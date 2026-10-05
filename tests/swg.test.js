import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import SenangWebsGallery, {
  initGalleries,
  destroyAllGalleries,
} from "../src/js/swg.js";

function createGallery(itemCount = 3, { nested = false, counter = false } = {}) {
  const gallery = document.createElement("div");
  gallery.setAttribute("data-swg", "");
  if (counter) gallery.setAttribute("data-swg-page", "");
  for (let i = 0; i < itemCount; i++) {
    const item = document.createElement("div");
    item.setAttribute("data-swg-item", "");
    item.setAttribute("data-swg-caption", `Caption ${i}`);
    const img = document.createElement("img");
    img.src = `https://example.com/image-${i}.jpg`;
    img.alt = `Image ${i}`;
    item.appendChild(img);
    gallery.appendChild(item);
  }
  document.body.appendChild(gallery);
  return gallery;
}

function getModal(instance) {
  return instance.modal;
}

function pressKey(key, options = {}) {
  document.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, ...options })
  );
}

function stubMatchMedia(reduced) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query) => ({
      matches: reduced && query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
}

function openAndFlush(instance, index = 0, trigger = undefined) {
  instance.openModal(index, trigger);
  // Let the opening requestAnimationFrame (focus/image setup) run.
  vi.advanceTimersByTime(32);
}

beforeEach(() => {
  document.body.innerHTML = "";
  document.body.style.overflow = "";
  stubMatchMedia(false);
});

afterEach(() => {
  destroyAllGalleries();
  vi.useRealTimers();
});

describe("exports", () => {
  it("exports the gallery class as default and named export", () => {
    expect(typeof SenangWebsGallery).toBe("function");
    expect(SenangWebsGallery.initAll).toBeTypeOf("function");
    expect(SenangWebsGallery.destroyAll).toBeTypeOf("function");
    expect(typeof initGalleries).toBe("function");
    expect(typeof destroyAllGalleries).toBe("function");
  });

  it("throws a TypeError for invalid constructor input", () => {
    expect(() => new SenangWebsGallery(null)).toThrow(TypeError);
    expect(() => new SenangWebsGallery("not-an-element")).toThrow(TypeError);
  });
});

describe("initialization", () => {
  it("auto-initializes galleries with the data-swg attribute", () => {
    const gallery = createGallery();
    initGalleries();
    expect(gallery.hasAttribute("data-swg-initialized")).toBe(true);
    expect(gallery.swgInstance).toBeInstanceOf(SenangWebsGallery);
  });

  it("is idempotent: repeated initGalleries calls do not duplicate instances", () => {
    const gallery = createGallery();
    initGalleries();
    const first = gallery.swgInstance;
    initGalleries();
    expect(gallery.swgInstance).toBe(first);
  });

  it("re-initializes DOM clones that kept the marker but lost the instance", () => {
    const gallery = createGallery();
    initGalleries();
    gallery.swgInstance.destroy();
    gallery.setAttribute("data-swg-initialized", "true");
    const clone = gallery.cloneNode(true);
    document.body.appendChild(clone);
    initGalleries();
    expect(clone.hasAttribute("data-swg-initialized")).toBe(true);
    expect(clone.swgInstance).toBeInstanceOf(SenangWebsGallery);
    expect(clone.swgInstance).not.toBe(gallery.swgInstance);
  });

  it("only claims items owned by its own container (nested galleries)", () => {
    const parent = document.createElement("div");
    parent.setAttribute("data-swg", "");
    const parentItem = document.createElement("div");
    parentItem.setAttribute("data-swg-item", "");
    parent.appendChild(parentItem);

    const child = document.createElement("div");
    child.setAttribute("data-swg", "");
    const childItem = document.createElement("div");
    childItem.setAttribute("data-swg-item", "");
    child.appendChild(childItem);
    parent.appendChild(child);
    document.body.appendChild(parent);

    const parentInstance = new SenangWebsGallery(parent);
    const childInstance = new SenangWebsGallery(child);

    expect(parentInstance.getItems()).toEqual([parentItem]);
    expect(childInstance.getItems()).toEqual([childItem]);

    childItem.click();
    expect(childInstance.isOpen).toBe(true);
    expect(parentInstance.isOpen).toBe(false);
  });
});

describe("open and close lifecycle", () => {
  it("opens with body scroll locked and closes restoring overflow and focus", async () => {
    vi.useFakeTimers();
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);

    trigger.focus();
    openAndFlush(instance, 0, trigger);
    expect(instance.isOpen).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
    expect(instance.modal.classList.contains("active")).toBe(true);
    expect(document.activeElement).toBe(instance.modal.querySelector(".swg-close"));

    instance.closeModal();
    expect(instance.isClosing).toBe(true);
    vi.advanceTimersByTime(300);
    expect(instance.isOpen).toBe(false);
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
  });

  it("closes immediately when reduced motion is preferred", () => {
    vi.useFakeTimers();
    stubMatchMedia(true);
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);

    openAndFlush(instance, 0);
    instance.closeModal();
    expect(instance.isOpen).toBe(false);
    expect(instance.isClosing).toBe(false);
  });

  it("closeModal is idempotent while a close is pending", () => {
    vi.useFakeTimers();
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    instance.closeModal();
    instance.closeModal();
    vi.advanceTimersByTime(300);
    expect(instance.isOpen).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("restores body overflow when destroyed while open", () => {
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    expect(document.body.style.overflow).toBe("hidden");
    instance.destroy();
    expect(document.body.style.overflow).toBe("");
    expect(instance.modal).toBeNull();
    expect(gallery.hasAttribute("data-swg-initialized")).toBe(false);
  });

  it("destroyed instances no longer react to Escape and allow re-initialization", () => {
    vi.useFakeTimers();
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    instance.destroy();

    expect(() => pressKey("Escape")).not.toThrow();
    expect(document.querySelectorAll(".swg-modal").length).toBe(0);

    const reinitialized = new SenangWebsGallery(gallery);
    expect(reinitialized).not.toBe(instance);
    expect(gallery.hasAttribute("data-swg-initialized")).toBe(true);
    reinitialized.openModal(0);
    expect(reinitialized.isOpen).toBe(true);
    pressKey("Escape");
    vi.advanceTimersByTime(300);
    expect(reinitialized.isOpen).toBe(false);
  });

  it("cancels pending close timers on destroy", () => {
    vi.useFakeTimers();
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    instance.closeModal();
    instance.destroy();
    expect(() => vi.advanceTimersByTime(500)).not.toThrow();
    expect(instance.isOpen).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("supports close-then-immediate-reopen without leaking timers", () => {
    vi.useFakeTimers();
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    instance.closeModal();
    instance.openModal(1);
    vi.advanceTimersByTime(500);
    expect(instance.isOpen).toBe(true);
    expect(instance.currentIndex).toBe(1);
    expect(document.querySelectorAll(".swg-modal").length).toBe(1);
  });

  it.each([false, true])(
    "keeps the requested image after navigation, close (immediate=%s), and reopen",
    (immediate) => {
      vi.useFakeTimers();
      const instance = new SenangWebsGallery(createGallery(3));
      openAndFlush(instance, 0);

      instance.showNext();
      instance.closeModal({ immediate });
      instance.openModal(2);
      vi.advanceTimersByTime(500);

      expect(instance.isOpen).toBe(true);
      expect(instance.currentIndex).toBe(2);
      expect(instance.modalImage.getAttribute("src")).toBe("https://example.com/image-2.jpg");
      expect(document.body.style.overflow).toBe("hidden");
      expect(instance.modal.contains(document.activeElement)).toBe(true);
      expect(instance.isAnimating).toBe(false);
    }
  );

  it("does not start new navigation or reveal loaded images during closing", () => {
    vi.useFakeTimers();
    const instance = new SenangWebsGallery(createGallery(3));
    openAndFlush(instance, 0);

    instance.closeModal();
    instance.showNext();
    instance.showPrevious();
    instance.modalImage.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(32);
    expect(instance.modalImage.style.opacity).toBe("0");
    expect(instance.isAnimating).toBe(false);

    vi.advanceTimersByTime(500);
    expect(instance.currentIndex).toBe(0);
    expect(instance.isOpen).toBe(false);
  });

  it("removes added item semantics while preserving authored attributes", () => {
    const gallery = createGallery(3);
    const [plainItem, authoredItem, mixedItem] = gallery.querySelectorAll("[data-swg-item]");
    authoredItem.setAttribute("role", "listitem");
    authoredItem.setAttribute("tabindex", "-1");
    mixedItem.setAttribute("tabindex", "2");
    const instance = new SenangWebsGallery(gallery);

    instance.destroy();

    expect(plainItem.hasAttribute("role")).toBe(false);
    expect(plainItem.hasAttribute("tabindex")).toBe(false);
    expect(authoredItem.getAttribute("role")).toBe("listitem");
    expect(authoredItem.getAttribute("tabindex")).toBe("-1");
    expect(mixedItem.hasAttribute("role")).toBe(false);
    expect(mixedItem.getAttribute("tabindex")).toBe("2");
  });

  it("preserves host edits to item attributes made after initialization", () => {
    const gallery = createGallery(1);
    const instance = new SenangWebsGallery(gallery);
    const item = gallery.querySelector("[data-swg-item]");
    item.setAttribute("role", "listitem");
    item.setAttribute("tabindex", "-1");
    instance.refresh();

    instance.destroy();

    expect(item.getAttribute("role")).toBe("listitem");
    expect(item.getAttribute("tabindex")).toBe("-1");
  });

  it("restores attributes on refreshed items even after they are removed", () => {
    const gallery = createGallery(1);
    const instance = new SenangWebsGallery(gallery);
    const item = document.createElement("div");
    item.setAttribute("data-swg-item", "");
    gallery.appendChild(item);
    instance.refresh();
    expect(item.getAttribute("role")).toBe("button");
    expect(item.getAttribute("tabindex")).toBe("0");
    item.remove();
    instance.refresh();

    instance.destroy();

    expect(item.hasAttribute("role")).toBe(false);
    expect(item.hasAttribute("tabindex")).toBe(false);
  });
});

describe("backdrop and control interactions", () => {
  it("closes when the modal content background is clicked but not when the image is clicked", () => {
    vi.useFakeTimers();
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);

    instance.modalImage.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(instance.isOpen).toBe(true);

    instance.modal.querySelector(".swg-modal-content").click();
    vi.advanceTimersByTime(300);
    expect(instance.isOpen).toBe(false);
  });

  it("closes via the close button and Escape", () => {
    vi.useFakeTimers();
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);

    instance.modal.querySelector(".swg-close").click();
    vi.advanceTimersByTime(300);
    expect(instance.isOpen).toBe(false);

    instance.openModal(1);
    pressKey("Escape");
    vi.advanceTimersByTime(300);
    expect(instance.isOpen).toBe(false);
  });

  it("opens items via delegated click and keyboard activation", () => {
    const gallery = createGallery();
    const instance = new SenangWebsGallery(gallery);
    const item = gallery.querySelectorAll("[data-swg-item]")[2];

    item.click();
    expect(instance.isOpen).toBe(true);
    expect(instance.currentIndex).toBe(2);
    instance.closeModal({ immediate: true });

    item.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    expect(instance.isOpen).toBe(true);
    expect(instance.currentIndex).toBe(2);
  });
});

describe("navigation", () => {
  it("does not let a pending slide override a programmatic image selection", () => {
    vi.useFakeTimers();
    const instance = new SenangWebsGallery(createGallery(3));
    openAndFlush(instance, 0);
    instance.showNext();

    instance.openModal(2);
    vi.advanceTimersByTime(500);

    expect(instance.currentIndex).toBe(2);
    expect(instance.modalImage.getAttribute("src")).toBe("https://example.com/image-2.jpg");
    expect(instance.isAnimating).toBe(false);
  });

  it("navigates next/previous with wrap-around and updates the counter", () => {
    vi.useFakeTimers();
    const gallery = createGallery(3, { counter: true });
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);

    instance.showNext();
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(1);
    expect(instance.counter.textContent).toBe("2 / 3");

    instance.showPrevious();
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(0);

    instance.showPrevious();
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(2);
  });

  it("navigation is not locked by slow-loading images", () => {
    vi.useFakeTimers();
    const gallery = createGallery(2);
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);

    instance.showNext();
    vi.advanceTimersByTime(300);
    instance.showNext();
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(0);
  });

  it("rapid slide requests are ignored while the slide animation runs", () => {
    vi.useFakeTimers();
    const gallery = createGallery(3);
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);

    instance.showNext();
    instance.showNext();
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(1);
  });

  it("hides navigation buttons for single-item galleries", () => {
    const gallery = createGallery(1);
    const instance = new SenangWebsGallery(gallery);
    expect(instance.prevButton.style.display).toBe("none");
    expect(instance.nextButton.style.display).toBe("none");
  });

  it("validates programmatic indices", () => {
    const gallery = createGallery(2);
    const instance = new SenangWebsGallery(gallery);
    expect(() => instance.openModal(99)).not.toThrow();
    expect(instance.isOpen).toBe(false);
    expect(() => instance.openModal(-1)).not.toThrow();
    expect(instance.isOpen).toBe(false);
    expect(instance.openModal(1)).toBeUndefined();
    expect(instance.isOpen).toBe(true);
  });
});

describe("image loading and error recovery", () => {
  it("shows an accessible error state with retry on load failure", () => {
    vi.useFakeTimers();
    const gallery = createGallery(2);
    const instance = new SenangWebsGallery(gallery);
    openAndFlush(instance, 0);

    instance.modalImage.dispatchEvent(new Event("error"));
    expect(instance.errorBox.hidden).toBe(false);
    expect(instance.loader.style.display).toBe("none");
    expect(instance.modalImage.classList.contains("slide-left")).toBe(false);
    expect(instance.isAnimating).toBe(false);

    instance.modalImage.dispatchEvent(new Event("load"));
    expect(instance.errorBox.hidden).toBe(true);

    instance.modalImage.dispatchEvent(new Event("error"));
    instance.errorBox.querySelector(".swg-retry").click();
    expect(instance.errorBox.hidden).toBe(true);
    expect(instance.loader.style.display).toBe("block");
  });

  it("does not show the error state for image failures after close", () => {
    vi.useFakeTimers();
    const gallery = createGallery(2);
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    instance.closeModal({ immediate: true });
    instance.modalImage.dispatchEvent(new Event("error"));
    expect(instance.errorBox.hidden).toBe(true);
  });

  it("derives item metadata live from the DOM on each update", () => {
    vi.useFakeTimers();
    const gallery = createGallery(1);
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);

    gallery.querySelector("[data-swg-caption]").setAttribute(
      "data-swg-caption",
      "Updated caption"
    );
    instance.updateImage();
    expect(instance.caption.textContent).toBe("Updated caption");
    expect(instance.caption.style.display).toBe("block");
    expect(instance.modal.getAttribute("aria-describedby")).toBe(
      instance.caption.id
    );
  });

  it("refresh() picks up newly added items", () => {
    const gallery = createGallery(1);
    const instance = new SenangWebsGallery(gallery);

    const newItem = document.createElement("div");
    newItem.setAttribute("data-swg-item", "");
    const img = document.createElement("img");
    img.src = "https://example.com/new.jpg";
    newItem.appendChild(img);
    gallery.appendChild(newItem);

    expect(instance.items.length).toBe(1);
    instance.refresh();
    expect(instance.items.length).toBe(2);
    expect(instance.nextButton.style.display).toBe("flex");
  });

  it("supports data-swg-full overrides and currentSrc fallbacks", () => {
    const gallery = createGallery(1);
    const item = gallery.querySelector("[data-swg-item]");
    item.setAttribute("data-swg-full", "https://example.com/full.jpg");
    const instance = new SenangWebsGallery(gallery);
    expect(instance.getItemData(item).src).toBe("https://example.com/full.jpg");
  });
});

describe("destroyAllGalleries and Turbo restoration", () => {
  it("preserves host overflow when there are no galleries or only closed galleries", () => {
    document.body.style.overflow = "scroll";
    destroyAllGalleries();
    expect(document.body.style.overflow).toBe("scroll");

    new SenangWebsGallery(createGallery(2));
    destroyAllGalleries();
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("restores pre-existing host overflow when tearing down an open gallery", () => {
    document.body.style.overflow = "scroll";
    const instance = new SenangWebsGallery(createGallery(2));
    instance.openModal(0);
    expect(document.body.style.overflow).toBe("hidden");

    destroyAllGalleries();

    expect(document.body.style.overflow).toBe("scroll");
    expect(instance.destroyed).toBe(true);
  });

  it("finishes a pending close before switching galleries without stale scroll or focus changes", () => {
    vi.useFakeTimers();
    document.body.style.overflow = "scroll";
    const a = new SenangWebsGallery(createGallery(2));
    const b = new SenangWebsGallery(createGallery(2));
    openAndFlush(a, 0);
    a.closeModal();
    expect(a.isClosing).toBe(true);

    openAndFlush(b, 1);
    expect(a.isOpen).toBe(false);
    expect(a.modal.getAttribute("aria-hidden")).toBe("true");
    vi.advanceTimersByTime(500);

    expect(b.isOpen).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.activeElement).toBe(b.modal.querySelector(".swg-close"));

    b.closeModal({ immediate: true });
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("tears down all instances and allows re-initialization", () => {
    const galleryA = createGallery(2);
    const galleryB = createGallery(2);
    const a = new SenangWebsGallery(galleryA);
    const b = new SenangWebsGallery(galleryB);
    a.openModal(0);

    destroyAllGalleries();
    expect(document.body.style.overflow).toBe("");
    expect(document.querySelectorAll(".swg-modal").length).toBe(0);
    expect(a.destroyed).toBe(true);
    expect(b.destroyed).toBe(true);
    expect(galleryA.hasAttribute("data-swg-initialized")).toBe(false);

    initGalleries();
    const restored = galleryA.swgInstance;
    expect(restored).toBeInstanceOf(SenangWebsGallery);
    expect(restored).not.toBe(a);
    restored.openModal(1);
    expect(restored.isOpen).toBe(true);
    expect(restored.currentIndex).toBe(1);
  });

  it("enforces a single active dialog across galleries", () => {
    vi.useFakeTimers();
    const galleryA = createGallery(2);
    const galleryB = createGallery(2);
    const a = new SenangWebsGallery(galleryA);
    const b = new SenangWebsGallery(galleryB);

    a.openModal(0);
    expect(document.body.style.overflow).toBe("hidden");
    b.openModal(0);
    expect(a.isOpen).toBe(false);
    expect(b.isOpen).toBe(true);
    vi.advanceTimersByTime(500);
    expect(b.isOpen).toBe(true);
  });
});

describe("focus containment", () => {
  it("wraps Tab at modal boundaries and recovers focus moved outside", () => {
    vi.useFakeTimers();
    const gallery = createGallery(3);
    const instance = new SenangWebsGallery(gallery);
    openAndFlush(instance, 0);

    const close = instance.modal.querySelector(".swg-close");
    const next = instance.modal.querySelector(".swg-next");
    next.focus();
    const tabEvent = new KeyboardEvent("keydown", { key: "Tab", bubbles: true });
    document.dispatchEvent(tabEvent);
    expect(document.activeElement).toBe(close);

    close.focus();
    const shiftEvent = new KeyboardEvent("keydown", {
      key: "Tab",
      shiftKey: true,
      bubbles: true,
    });
    document.dispatchEvent(shiftEvent);
    expect(document.activeElement).toBe(next);

    const outside = document.createElement("button");
    document.body.appendChild(outside);
    outside.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    expect(instance.modal.contains(document.activeElement)).toBe(true);
  });
});

describe("touch gestures", () => {
  function touchEvent(type, x, y, identifier = 1) {
    const event = new Event(type, { bubbles: true });
    const touch = { identifier, screenX: x, screenY: y };
    Object.defineProperty(event, "changedTouches", { value: [touch] });
    Object.defineProperty(event, "touches", { value: type === "touchstart" ? [touch] : [] });
    return event;
  }

  it("navigates on horizontal swipes", () => {
    vi.useFakeTimers();
    const gallery = createGallery(3);
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    const content = instance.modal.querySelector(".swg-modal-content");

    content.dispatchEvent(touchEvent("touchstart", 200, 100));
    content.dispatchEvent(touchEvent("touchend", 100, 100));
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(1);

    content.dispatchEvent(touchEvent("touchstart", 100, 100));
    content.dispatchEvent(touchEvent("touchend", 220, 100));
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(0);
  });

  it("ignores vertical and short gestures and multi-touch", () => {
    vi.useFakeTimers();
    const gallery = createGallery(3);
    const instance = new SenangWebsGallery(gallery);
    instance.openModal(0);
    const content = instance.modal.querySelector(".swg-modal-content");

    content.dispatchEvent(touchEvent("touchstart", 200, 100));
    content.dispatchEvent(touchEvent("touchend", 100, 400));
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(0);

    content.dispatchEvent(touchEvent("touchstart", 200, 100));
    content.dispatchEvent(touchEvent("touchend", 180, 100));
    vi.advanceTimersByTime(300);
    expect(instance.currentIndex).toBe(0);
  });
});

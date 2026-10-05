/* Icon subset vendored from @bookklik/senangstart-icons (MIT, https://github.com/a-hakik/senangstart-icons)
   Only the three icons used by the gallery are bundled to keep the payload small. */
const ICONS = {
  "x-mark": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><g><path d="M6 18L18 6M6 6l12 12" /></g></svg>',
  "arrow-left": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><g><path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></g></svg>',
  "arrow-right": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><g><path d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></g></svg>',
};

const INITIALIZED_ATTR = "data-swg-initialized";
const TRANSITION_FALLBACK_MS = 300;
const SWIPE_THRESHOLD_PX = 50;

let instanceCount = 0;
const liveInstances = new Set();
let activeGallery = null;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

class SenangWebsGallery {
  constructor(galleryElement) {
    if (!galleryElement || galleryElement.nodeType !== 1) {
      throw new TypeError(
        "SenangWebsGallery requires a DOM element as the first argument."
      );
    }

    // Idempotent construction: return the live instance, or clean up a
    // stale one left behind by DOM cloning (e.g. Turbo cache restore).
    const existing = galleryElement.swgInstance;
    if (existing) {
      if (!existing.destroyed) return existing;
      existing.destroy();
    }

    this.gallery = galleryElement;
    this.instanceId = ++instanceCount;
    this.items = [];
    this.itemAttributes = new Map();
    this.modal = null;
    this.modalImage = null;
    this.loader = null;
    this.errorBox = null;
    this.caption = null;
    this.counter = null;
    this.prevButton = null;
    this.nextButton = null;
    this.isOpen = false;
    this.isAnimating = false;
    this.isClosing = false;
    this.destroyed = false;
    this.showCounter = this.gallery.hasAttribute("data-swg-page");
    this.currentIndex = 0;
    this.loadToken = 0;
    this.previouslyFocusedElement = null;
    this.triggerElement = null;
    this.previousBodyOverflow = "";
    this.bodyLocked = false;

    // Tracked handlers and pending work so teardown is complete (F03)
    this.keydownHandler = null;
    this.itemClickHandler = null;
    this.itemKeydownHandler = null;
    this.closeTimer = null;
    this.slideTimer = null;
    this.rafIds = [];

    // Touch tracking with gesture-intent checks
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchId = null;

    this.gallery.swgInstance = this;
    this.gallery.setAttribute(INITIALIZED_ATTR, "true");
    liveInstances.add(this);

    this.init();
  }

  /* ---------- Lifecycle ---------- */

  init() {
    this.refresh();
    this.createModal();
    this.bindEvents();
  }

  /**
   * Re-scan the gallery container. Item metadata (sources, captions) is
   * derived live on every open/navigation, so this only re-applies
   * accessibility attributes to newly added items and updates button
   * visibility. Call after adding, removing or replacing gallery items.
   */
  refresh() {
    if (this.destroyed) return;

    this.items = this.getItems();

    this.items.forEach((item) => {
      if (!item.matches("a[href], button")) {
        const addedAttributes = this.itemAttributes.get(item) || new Map();
        for (const [name, value] of [["role", "button"], ["tabindex", "0"]]) {
          if (!item.hasAttribute(name)) {
            item.setAttribute(name, value);
            addedAttributes.set(name, value);
          }
        }
        if (addedAttributes.size > 0) {
          this.itemAttributes.set(item, addedAttributes);
        }
      }
    });

    this.updateButtonVisibility();
  }

  getItems() {
    return Array.from(
      this.gallery.querySelectorAll("[data-swg-item]")
    ).filter((item) => item.closest("[data-swg]") === this.gallery);
  }

  getItemData(item) {
    const image = item.querySelector("img");
    // Explicit override, then the browser-selected source (respects
    // srcset/picture), then the declared src, then an anchor href.
    const src =
      item.getAttribute("data-swg-full") ||
      (image ? image.currentSrc || image.getAttribute("src") || image.src : "") ||
      (item.matches("a[href]") ? item.getAttribute("href") : "") ||
      "";
    const alt = image?.alt || item.getAttribute("data-swg-caption") || "";
    const caption = item.getAttribute("data-swg-caption") || "";
    return { element: item, src, alt, caption };
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;

    this.clearTimers();
    this.cancelAnimationFrames();

    if (this.itemClickHandler) {
      this.gallery.removeEventListener("click", this.itemClickHandler);
      this.itemClickHandler = null;
    }
    if (this.itemKeydownHandler) {
      this.gallery.removeEventListener("keydown", this.itemKeydownHandler);
      this.itemKeydownHandler = null;
    }
    if (this.keydownHandler) {
      document.removeEventListener("keydown", this.keydownHandler);
      this.keydownHandler = null;
    }

    if (activeGallery === this) {
      activeGallery = null;
    }
    liveInstances.delete(this);

    const wasOpen = this.isOpen;
    this.isOpen = false;
    this.isAnimating = false;
    this.isClosing = false;

    if (this.modal && this.modal.parentNode) {
      this.modal.parentNode.removeChild(this.modal);
    }
    this.modal = null;
    this.modalImage = null;
    this.loader = null;
    this.errorBox = null;
    this.caption = null;
    this.counter = null;
    this.prevButton = null;
    this.nextButton = null;
    this.items = [];

    if (wasOpen) {
      this.restoreBodyOverflow();
      this.restoreFocus();
    }

    // Restore only attributes we added, preserving subsequent host changes.
    this.itemAttributes.forEach((attributes, item) => {
      attributes.forEach((value, name) => {
        if (item.getAttribute(name) === value) {
          item.removeAttribute(name);
        }
      });
    });
    this.itemAttributes.clear();

    this.gallery.removeAttribute(INITIALIZED_ATTR);
    delete this.gallery.swgInstance;
  }

  /* ---------- Setup ---------- */

  createModal() {
    const modal = document.createElement("div");
    modal.className = "swg-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Image gallery");
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
            <div class="swg-modal-overlay"></div>
            <div class="swg-modal-content">
                ${this.showCounter ? '<div class="swg-counter" aria-live="polite"></div>' : ""}
                <button type="button" class="swg-close" aria-label="Close gallery">
                    ${ICONS["x-mark"]}
                </button>
                <button type="button" class="swg-prev" aria-label="Previous image">
                    ${ICONS["arrow-left"]}
                </button>
                <button type="button" class="swg-next" aria-label="Next image">
                    ${ICONS["arrow-right"]}
                </button>
                <div class="swg-image-container">
                    <div class="swg-loader" role="status" aria-label="Loading image"></div>
                    <div class="swg-error" role="alert" hidden>
                        <p>Failed to load image.</p>
                        <button type="button" class="swg-retry">Retry</button>
                    </div>
                    <img class="swg-modal-image" src="" alt="">
                </div>
                <div class="swg-caption"></div>
            </div>
        `;

    document.body.appendChild(modal);

    this.modal = modal;
    this.modalImage = modal.querySelector(".swg-modal-image");
    this.loader = modal.querySelector(".swg-loader");
    this.errorBox = modal.querySelector(".swg-error");
    this.caption = modal.querySelector(".swg-caption");
    this.counter = modal.querySelector(".swg-counter");
    this.prevButton = modal.querySelector(".swg-prev");
    this.nextButton = modal.querySelector(".swg-next");

    this.caption.id = `swg-caption-${this.instanceId}`;
    this.modalImage.addEventListener("load", () => {
      this.onImageLoad();
    });
    this.modalImage.addEventListener("error", () => {
      this.onImageError();
    });

    this.updateButtonVisibility();
  }

  bindEvents() {
    this.modal.querySelector(".swg-close").addEventListener("click", () => {
      this.closeModal();
    });
    this.modal.querySelector(".swg-prev").addEventListener("click", () => {
      this.showPrevious();
    });
    this.modal.querySelector(".swg-next").addEventListener("click", () => {
      this.showNext();
    });
    this.modal.querySelector(".swg-retry").addEventListener("click", () => {
      this.retryCurrentImage();
    });

    // F01: the content box is a full-screen sibling of the overlay, so it
    // receives clicks on empty space. Close only on exact background hits.
    this.modal.querySelector(".swg-modal-content").addEventListener("click", (e) => {
      if (
        e.target === e.currentTarget ||
        e.target.classList.contains("swg-modal-overlay")
      ) {
        this.closeModal();
      }
    });

    this.keydownHandler = (e) => {
      if (!this.isOpen || this.destroyed) return;

      switch (e.key) {
        case "Escape":
          this.closeModal();
          break;
        case "ArrowLeft":
          this.showPrevious();
          break;
        case "ArrowRight":
          this.showNext();
          break;
        case "Tab":
          this.trapFocus(e);
          break;
      }
    };
    document.addEventListener("keydown", this.keydownHandler);

    // F07: delegated item handling so appended/replaced items work without
    // re-initialization; index is resolved from live DOM at event time.
    this.itemClickHandler = (e) => {
      if (this.destroyed) return;
      const item = e.target.closest("[data-swg-item]");
      if (!item || item.closest("[data-swg]") !== this.gallery) return;
      e.preventDefault();
      const index = this.getItems().indexOf(item);
      if (index !== -1) {
        this.openModal(index, item);
      }
    };
    this.gallery.addEventListener("click", this.itemClickHandler);

    this.itemKeydownHandler = (e) => {
      if (this.destroyed) return;
      if (e.key !== "Enter" && e.key !== " ") return;
      const item = e.target.closest("[data-swg-item]");
      if (!item || item.closest("[data-swg]") !== this.gallery) return;
      if (item.matches("a[href], button")) return;
      e.preventDefault();
      const index = this.getItems().indexOf(item);
      if (index !== -1) {
        this.openModal(index, item);
      }
    };
    this.gallery.addEventListener("keydown", this.itemKeydownHandler);

    // Touch swipe support with gesture-intent checks (horizontal intent,
    // single touch, touch identity tracked).
    const modalContent = this.modal.querySelector(".swg-modal-content");

    modalContent.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) {
          this.touchId = null;
          return;
        }
        const touch = e.changedTouches[0];
        this.touchId = touch.identifier;
        this.touchStartX = touch.screenX;
        this.touchStartY = touch.screenY;
      },
      { passive: true }
    );

    modalContent.addEventListener(
      "touchend",
      (e) => {
        if (this.touchId === null) return;
        const touch = Array.from(e.changedTouches).find(
          (t) => t.identifier === this.touchId
        );
        this.touchId = null;
        if (!touch || e.touches.length > 0) return;

        const diffX = this.touchStartX - touch.screenX;
        const diffY = this.touchStartY - touch.screenY;

        // Ignore vertical or diagonal gestures; those are scrolling intents.
        if (Math.abs(diffX) < SWIPE_THRESHOLD_PX) return;
        if (Math.abs(diffY) > Math.abs(diffX) / 2) return;

        if (diffX > 0) {
          this.showNext();
        } else {
          this.showPrevious();
        }
      },
      { passive: true }
    );
  }

  /* ---------- Focus management (F08) ---------- */

  trapFocus(e) {
    if (!this.modal) return;

    const focusableElements = Array.from(
      this.modal.querySelectorAll("button:not([disabled])")
    ).filter((element) => {
      if (element.closest("[hidden]")) return false;
      const style = window.getComputedStyle(element);
      return style.display !== "none" && style.visibility !== "hidden";
    });

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    const active = document.activeElement;

    // Recover when host code moved focus outside the dialog.
    if (!this.modal.contains(active)) {
      e.preventDefault();
      firstElement.focus({ preventScroll: true });
      return;
    }

    if (e.shiftKey && active === firstElement) {
      e.preventDefault();
      lastElement.focus({ preventScroll: true });
    } else if (!e.shiftKey && active === lastElement) {
      e.preventDefault();
      firstElement.focus({ preventScroll: true });
    }
  }

  restoreFocus() {
    const target =
      this.triggerElement &&
      document.contains(this.triggerElement) &&
      this.triggerElement.isConnected
        ? this.triggerElement
        : this.previouslyFocusedElement;

    if (target && document.contains(target)) {
      target.focus({ preventScroll: true });
    }
    this.triggerElement = null;
    this.previouslyFocusedElement = null;
  }

  /* ---------- Open / close ---------- */

  openModal(index, triggerElement) {
    if (this.destroyed || !this.modal) return;
    if (typeof index !== "number" || !Number.isInteger(index)) return;

    const items = this.getItems();
    if (items.length === 0) return;
    if (index < 0 || index >= items.length) return;

    // Single active dialog policy: never let two galleries be open at once.
    if (activeGallery && activeGallery !== this) {
      activeGallery.closeModal({ immediate: true });
    }
    activeGallery = this;
    this.cancelSlide();

    // Reopening while a close transition is pending: cancel the stale close.
    const wasClosing = this.isClosing;
    if (this.isClosing) {
      if (this.closeTimer !== null) {
        clearTimeout(this.closeTimer);
        this.closeTimer = null;
      }
      this.isClosing = false;
      this.modal.classList.add("active");
      this.modal.setAttribute("aria-hidden", "false");
    }

    const wasOpen = this.isOpen;
    this.isOpen = true;
    this.currentIndex = index;

    if (!wasOpen) {
      this.previouslyFocusedElement = document.activeElement;
      this.triggerElement = triggerElement || document.activeElement;
      this.previousBodyOverflow = document.body.style.overflow;
      this.isClosing = false;
      this.lockBodyScroll();
      this.modalImage.style.opacity = "0";
      this.modalImage.classList.remove("slide-left", "slide-right");
      if (this.errorBox) this.errorBox.hidden = true;
      this.modal.setAttribute("aria-hidden", "false");
      this.modal.classList.add("active");

      this.nextFrame(() => {
        if (this.destroyed || !this.isOpen) return;
        this.updateImage();
        this.modal
          .querySelector(".swg-close")
          .focus({ preventScroll: true });
      });
    } else {
      // Already open: treat as navigation to the requested index.
      this.updateImage();
      if (wasClosing) {
        this.modal.querySelector(".swg-close").focus({ preventScroll: true });
      }
    }
  }

  closeModal({ immediate = false } = {}) {
    if (this.destroyed || !this.isOpen) return;
    const closeImmediately = immediate || prefersReducedMotion();
    if (this.isClosing && !closeImmediately) return;

    // Immediate closure must supersede an existing close transition, and
    // pending image/navigation work must not survive closing or reopening.
    this.clearTimers();
    this.cancelAnimationFrames();

    const finalize = () => {
      this.closeTimer = null;
      this.isClosing = false;
      this.isOpen = false;
      this.isAnimating = false;

      if (activeGallery === this) {
        activeGallery = null;
      }

      if (this.modal) {
        this.modal.classList.remove("active");
        this.modal.setAttribute("aria-hidden", "true");
        if (this.modalImage) {
          this.modalImage.classList.remove("slide-left", "slide-right");
        }
      }

      this.restoreBodyOverflow();
      this.restoreFocus();
    };

    if (closeImmediately) {
      finalize();
      return;
    }

    this.isClosing = true;
    if (this.modalImage) {
      this.modalImage.style.opacity = "0";
    }

    this.closeTimer = this.scheduleTimeout(
      finalize,
      this.getTransitionDuration()
    );
  }

  /* ---------- Navigation ---------- */

  showPrevious() {
    if (this.destroyed || !this.isOpen || this.isClosing || this.isAnimating) return;
    const items = this.getItems();
    if (items.length <= 1) return;
    this.animateSlide("right", () => {
      this.currentIndex =
        (this.currentIndex - 1 + items.length) % items.length;
      this.updateImage();
    });
  }

  showNext() {
    if (this.destroyed || !this.isOpen || this.isClosing || this.isAnimating) return;
    const items = this.getItems();
    if (items.length <= 1) return;
    this.animateSlide("left", () => {
      this.currentIndex = (this.currentIndex + 1) % items.length;
      this.updateImage();
    });
  }

  animateSlide(direction, callback) {
    if (!this.modalImage) return;
    this.isAnimating = true;

    this.modalImage.classList.add(`slide-${direction}`);
    this.modalImage.style.opacity = "0";

    this.slideTimer = this.scheduleTimeout(() => {
      this.slideTimer = null;
      this.modalImage.classList.remove("slide-left", "slide-right");
      callback();
      // Slide transition state is decoupled from network loading (F06):
      // navigation is available again as soon as the new source is applied.
      this.isAnimating = false;
    }, this.getTransitionDuration());
  }

  retryCurrentImage() {
    if (this.destroyed || !this.isOpen || this.isClosing) return;
    if (this.errorBox) this.errorBox.hidden = true;
    this.updateImage();
  }

  onImageLoad() {
    if (this.destroyed || !this.isOpen || this.isClosing) return;
    if (!this.modalImage || !this.modalImage.getAttribute("src")) return;
    if (this.errorBox) this.errorBox.hidden = true;
    if (this.loader) this.loader.style.display = "none";
    this.modalImage.classList.remove("slide-left", "slide-right");
    this.nextFrame(() => {
      if (this.destroyed || !this.isOpen || this.isClosing || !this.modalImage) return;
      this.modalImage.style.opacity = "1";
    });
  }

  onImageError() {
    if (this.loader) this.loader.style.display = "none";
    if (!this.destroyed && this.isOpen && !this.isClosing) {
      // Finalize visual state and surface a recoverable error (F06).
      if (this.modalImage) {
        this.modalImage.style.opacity = "0";
        this.modalImage.classList.remove("slide-left", "slide-right");
      }
      if (this.errorBox) this.errorBox.hidden = false;
    }
  }

  updateImage() {
    if (this.destroyed || !this.modal || !this.isOpen) return;

    const items = this.getItems();
    if (items.length === 0) return;
    if (this.currentIndex < 0 || this.currentIndex >= items.length) {
      this.currentIndex = 0;
    }

    const item = this.getItemData(items[this.currentIndex]);
    const token = ++this.loadToken;

    if (this.loader) {
      this.loader.style.display = item.src ? "block" : "none";
    }
    if (this.errorBox) this.errorBox.hidden = true;
    if (!item.src) {
      this.onImageError();
      return;
    }

    this.modalImage.style.opacity = "0";
    this.modalImage.src = item.src;
    this.modalImage.alt = item.alt || item.caption || "";

    // Cached images never fire a load/error event.
    if (this.modalImage.complete) {
      if (this.modalImage.naturalWidth > 0) {
        this.onImageLoad();
      } else {
        this.onImageError();
      }
    }

    if (this.caption) {
      if (item.caption !== "") {
        this.caption.textContent = item.caption;
        this.caption.style.display = "block";
        this.modal.setAttribute("aria-describedby", this.caption.id);
      } else {
        this.caption.textContent = "";
        this.caption.style.display = "none";
        this.modal.removeAttribute("aria-describedby");
      }
    }

    if (this.showCounter && this.counter) {
      this.counter.textContent = `${this.currentIndex + 1} / ${items.length}`;
    }

    this.preloadNeighbors(items);
  }

  preloadNeighbors(items) {
    if (items.length <= 1) return;

    const current = this.getItemData(items[this.currentIndex]).src;
    const urls = new Set();

    for (const offset of [1, -1]) {
      const index =
        (this.currentIndex + offset + items.length) % items.length;
      const src = this.getItemData(items[index]).src;
      if (src && src !== current) {
        urls.add(src);
      }
    }

    urls.forEach((url) => {
      const preloadImg = new Image();
      preloadImg.src = url;
    });
  }

  /* ---------- Helpers ---------- */

  updateButtonVisibility() {
    const hidden = this.items.length <= 1;
    if (this.prevButton) {
      this.prevButton.style.display = hidden ? "none" : "flex";
    }
    if (this.nextButton) {
      this.nextButton.style.display = hidden ? "none" : "flex";
    }
  }

  getTransitionDuration() {
    if (prefersReducedMotion()) {
      return 0;
    }
    if (this.modalImage) {
      const duration = parseFloat(
        window.getComputedStyle(this.modalImage).transitionDuration
      );
      if (!Number.isNaN(duration) && duration >= 0) {
        return duration * 1000 || TRANSITION_FALLBACK_MS;
      }
    }
    return TRANSITION_FALLBACK_MS;
  }

  lockBodyScroll() {
    if (this.bodyLocked) return;
    this.bodyLocked = true;
    document.body.style.overflow = "hidden";
  }

  restoreBodyOverflow() {
    if (!this.bodyLocked) return;
    this.bodyLocked = false;
    document.body.style.overflow = this.previousBodyOverflow;
  }

  scheduleTimeout(callback, delay) {
    const timer = setTimeout(() => {
      if (this.destroyed) return;
      callback();
    }, delay);
    return timer;
  }

  nextFrame(callback) {
    if (typeof requestAnimationFrame !== "function") {
      callback();
      return;
    }
    const id = requestAnimationFrame(() => {
      this.rafIds = this.rafIds.filter((pending) => pending !== id);
      if (this.destroyed) return;
      callback();
    });
    this.rafIds.push(id);
  }

  clearTimers() {
    if (this.closeTimer !== null) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.cancelSlide();
  }

  cancelSlide() {
    if (this.slideTimer !== null) {
      clearTimeout(this.slideTimer);
      this.slideTimer = null;
    }
    this.isAnimating = false;
    if (this.modalImage) {
      this.modalImage.classList.remove("slide-left", "slide-right");
    }
  }

  cancelAnimationFrames() {
    if (typeof cancelAnimationFrame === "function") {
      this.rafIds.forEach((id) => cancelAnimationFrame(id));
    }
    this.rafIds = [];
  }

  /* ---------- Registry helpers ---------- */

  static initAll() {
    initGalleries();
  }

  static destroyAll() {
    destroyAllGalleries();
  }
}

/* ---------- Auto-initialization ---------- */

function initGalleries() {
  if (typeof document === "undefined") return;

  document.querySelectorAll("[data-swg]").forEach((gallery) => {
    // The constructor is idempotent: it returns the live instance when one
    // already exists and re-initializes cloned/stale DOM nodes otherwise.
    new SenangWebsGallery(gallery);
  });
}

/**
 * Tear down every live instance. Used before Turbo caches the page (the
 * cache clones nodes and drops listeners while keeping attributes, which
 * would otherwise leave restored galleries inert) and on SPA navigation.
 */
function destroyAllGalleries() {
  Array.from(liveInstances).forEach((instance) => {
    instance.destroy();
  });
}

function setupAutoInit() {
  if (typeof document === "undefined") return;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGalleries);
  } else {
    initGalleries();
  }

  document.addEventListener("turbo:load", initGalleries);
  document.addEventListener("turbo:before-cache", destroyAllGalleries);
  document.addEventListener("livewire:navigated", initGalleries);
  document.addEventListener("livewire:navigating", destroyAllGalleries);
}

setupAutoInit();

export default SenangWebsGallery;
export {
  SenangWebsGallery,
  SenangWebsGallery as SWG,
  initGalleries,
  destroyAllGalleries,
};

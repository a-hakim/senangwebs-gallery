(function webpackUniversalModuleDefinition(root, factory) {
	if(typeof exports === 'object' && typeof module === 'object')
		module.exports = factory();
	else if(typeof define === 'function' && define.amd)
		define([], factory);
	else if(typeof exports === 'object')
		exports["SWG"] = factory();
	else
		root["SWG"] = factory();
})(this, () => {
return /******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	// The require scope
/******/ 	const __webpack_require__ = {};
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	// define getter/value functions for harmony exports
/******/ 	__webpack_require__.d = (exports, definition) => {
/******/ 		for(var key in definition) {
/******/ 			if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 				Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 			}
/******/ 		}
/******/ 	};
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop));
/******/ 	
/************************************************************************/
let __webpack_exports__ = {};

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  "default": () => (/* reexport */ swg)
});

// UNUSED EXPORTS: SWG, SenangWebsGallery, destroyAllGalleries, initGalleries

;// ./src/js/swg.js
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
/* Icon subset vendored from @bookklik/senangstart-icons (MIT, https://github.com/a-hakik/senangstart-icons)
   Only the three icons used by the gallery are bundled to keep the payload small. */
var ICONS = {
  "x-mark": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><g><path d="M6 18L18 6M6 6l12 12" /></g></svg>',
  "arrow-left": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><g><path d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></g></svg>',
  "arrow-right": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg"><g><path d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></g></svg>'
};
var INITIALIZED_ATTR = "data-swg-initialized";
var TRANSITION_FALLBACK_MS = 300;
var SWIPE_THRESHOLD_PX = 50;
var instanceCount = 0;
var liveInstances = new Set();
var activeGallery = null;
function prefersReducedMotion() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
var SenangWebsGallery = /*#__PURE__*/function () {
  function SenangWebsGallery(galleryElement) {
    _classCallCheck(this, SenangWebsGallery);
    if (!galleryElement || galleryElement.nodeType !== 1) {
      throw new TypeError("SenangWebsGallery requires a DOM element as the first argument.");
    }

    // Idempotent construction: return the live instance, or clean up a
    // stale one left behind by DOM cloning (e.g. Turbo cache restore).
    var existing = galleryElement.swgInstance;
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
  return _createClass(SenangWebsGallery, [{
    key: "init",
    value: function init() {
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
  }, {
    key: "refresh",
    value: function refresh() {
      var _this = this;
      if (this.destroyed) return;
      this.items = this.getItems();
      this.items.forEach(function (item) {
        if (!item.matches("a[href], button")) {
          var addedAttributes = _this.itemAttributes.get(item) || new Map();
          for (var _i = 0, _arr = [["role", "button"], ["tabindex", "0"]]; _i < _arr.length; _i++) {
            var _arr$_i = _slicedToArray(_arr[_i], 2),
              name = _arr$_i[0],
              value = _arr$_i[1];
            if (!item.hasAttribute(name)) {
              item.setAttribute(name, value);
              addedAttributes.set(name, value);
            }
          }
          if (addedAttributes.size > 0) {
            _this.itemAttributes.set(item, addedAttributes);
          }
        }
      });
      this.updateButtonVisibility();
    }
  }, {
    key: "getItems",
    value: function getItems() {
      var _this2 = this;
      return Array.from(this.gallery.querySelectorAll("[data-swg-item]")).filter(function (item) {
        return item.closest("[data-swg]") === _this2.gallery;
      });
    }
  }, {
    key: "getItemData",
    value: function getItemData(item) {
      var image = item.querySelector("img");
      // Explicit override, then the browser-selected source (respects
      // srcset/picture), then the declared src, then an anchor href.
      var src = item.getAttribute("data-swg-full") || (image ? image.currentSrc || image.getAttribute("src") || image.src : "") || (item.matches("a[href]") ? item.getAttribute("href") : "") || "";
      var alt = (image === null || image === void 0 ? void 0 : image.alt) || item.getAttribute("data-swg-caption") || "";
      var caption = item.getAttribute("data-swg-caption") || "";
      return {
        element: item,
        src: src,
        alt: alt,
        caption: caption
      };
    }
  }, {
    key: "destroy",
    value: function destroy() {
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
      liveInstances["delete"](this);
      var wasOpen = this.isOpen;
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
      this.itemAttributes.forEach(function (attributes, item) {
        attributes.forEach(function (value, name) {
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
  }, {
    key: "createModal",
    value: function createModal() {
      var _this3 = this;
      var modal = document.createElement("div");
      modal.className = "swg-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Image gallery");
      modal.setAttribute("aria-hidden", "true");
      modal.innerHTML = "\n            <div class=\"swg-modal-overlay\"></div>\n            <div class=\"swg-modal-content\">\n                ".concat(this.showCounter ? '<div class="swg-counter" aria-live="polite"></div>' : "", "\n                <button type=\"button\" class=\"swg-close\" aria-label=\"Close gallery\">\n                    ").concat(ICONS["x-mark"], "\n                </button>\n                <button type=\"button\" class=\"swg-prev\" aria-label=\"Previous image\">\n                    ").concat(ICONS["arrow-left"], "\n                </button>\n                <button type=\"button\" class=\"swg-next\" aria-label=\"Next image\">\n                    ").concat(ICONS["arrow-right"], "\n                </button>\n                <div class=\"swg-image-container\">\n                    <div class=\"swg-loader\" role=\"status\" aria-label=\"Loading image\"></div>\n                    <div class=\"swg-error\" role=\"alert\" hidden>\n                        <p>Failed to load image.</p>\n                        <button type=\"button\" class=\"swg-retry\">Retry</button>\n                    </div>\n                    <img class=\"swg-modal-image\" src=\"\" alt=\"\">\n                </div>\n                <div class=\"swg-caption\"></div>\n            </div>\n        ");
      document.body.appendChild(modal);
      this.modal = modal;
      this.modalImage = modal.querySelector(".swg-modal-image");
      this.loader = modal.querySelector(".swg-loader");
      this.errorBox = modal.querySelector(".swg-error");
      this.caption = modal.querySelector(".swg-caption");
      this.counter = modal.querySelector(".swg-counter");
      this.prevButton = modal.querySelector(".swg-prev");
      this.nextButton = modal.querySelector(".swg-next");
      this.caption.id = "swg-caption-".concat(this.instanceId);
      this.modalImage.addEventListener("load", function () {
        _this3.onImageLoad();
      });
      this.modalImage.addEventListener("error", function () {
        _this3.onImageError();
      });
      this.updateButtonVisibility();
    }
  }, {
    key: "bindEvents",
    value: function bindEvents() {
      var _this4 = this;
      this.modal.querySelector(".swg-close").addEventListener("click", function () {
        _this4.closeModal();
      });
      this.modal.querySelector(".swg-prev").addEventListener("click", function () {
        _this4.showPrevious();
      });
      this.modal.querySelector(".swg-next").addEventListener("click", function () {
        _this4.showNext();
      });
      this.modal.querySelector(".swg-retry").addEventListener("click", function () {
        _this4.retryCurrentImage();
      });

      // F01: the content box is a full-screen sibling of the overlay, so it
      // receives clicks on empty space. Close only on exact background hits.
      this.modal.querySelector(".swg-modal-content").addEventListener("click", function (e) {
        if (e.target === e.currentTarget || e.target.classList.contains("swg-modal-overlay")) {
          _this4.closeModal();
        }
      });
      this.keydownHandler = function (e) {
        if (!_this4.isOpen || _this4.destroyed) return;
        switch (e.key) {
          case "Escape":
            _this4.closeModal();
            break;
          case "ArrowLeft":
            _this4.showPrevious();
            break;
          case "ArrowRight":
            _this4.showNext();
            break;
          case "Tab":
            _this4.trapFocus(e);
            break;
        }
      };
      document.addEventListener("keydown", this.keydownHandler);

      // F07: delegated item handling so appended/replaced items work without
      // re-initialization; index is resolved from live DOM at event time.
      this.itemClickHandler = function (e) {
        if (_this4.destroyed) return;
        var item = e.target.closest("[data-swg-item]");
        if (!item || item.closest("[data-swg]") !== _this4.gallery) return;
        e.preventDefault();
        var index = _this4.getItems().indexOf(item);
        if (index !== -1) {
          _this4.openModal(index, item);
        }
      };
      this.gallery.addEventListener("click", this.itemClickHandler);
      this.itemKeydownHandler = function (e) {
        if (_this4.destroyed) return;
        if (e.key !== "Enter" && e.key !== " ") return;
        var item = e.target.closest("[data-swg-item]");
        if (!item || item.closest("[data-swg]") !== _this4.gallery) return;
        if (item.matches("a[href], button")) return;
        e.preventDefault();
        var index = _this4.getItems().indexOf(item);
        if (index !== -1) {
          _this4.openModal(index, item);
        }
      };
      this.gallery.addEventListener("keydown", this.itemKeydownHandler);

      // Touch swipe support with gesture-intent checks (horizontal intent,
      // single touch, touch identity tracked).
      var modalContent = this.modal.querySelector(".swg-modal-content");
      modalContent.addEventListener("touchstart", function (e) {
        if (e.touches.length !== 1) {
          _this4.touchId = null;
          return;
        }
        var touch = e.changedTouches[0];
        _this4.touchId = touch.identifier;
        _this4.touchStartX = touch.screenX;
        _this4.touchStartY = touch.screenY;
      }, {
        passive: true
      });
      modalContent.addEventListener("touchend", function (e) {
        if (_this4.touchId === null) return;
        var touch = Array.from(e.changedTouches).find(function (t) {
          return t.identifier === _this4.touchId;
        });
        _this4.touchId = null;
        if (!touch || e.touches.length > 0) return;
        var diffX = _this4.touchStartX - touch.screenX;
        var diffY = _this4.touchStartY - touch.screenY;

        // Ignore vertical or diagonal gestures; those are scrolling intents.
        if (Math.abs(diffX) < SWIPE_THRESHOLD_PX) return;
        if (Math.abs(diffY) > Math.abs(diffX) / 2) return;
        if (diffX > 0) {
          _this4.showNext();
        } else {
          _this4.showPrevious();
        }
      }, {
        passive: true
      });
    }

    /* ---------- Focus management (F08) ---------- */
  }, {
    key: "trapFocus",
    value: function trapFocus(e) {
      if (!this.modal) return;
      var focusableElements = Array.from(this.modal.querySelectorAll("button:not([disabled])")).filter(function (element) {
        if (element.closest("[hidden]")) return false;
        var style = window.getComputedStyle(element);
        return style.display !== "none" && style.visibility !== "hidden";
      });
      if (focusableElements.length === 0) return;
      var firstElement = focusableElements[0];
      var lastElement = focusableElements[focusableElements.length - 1];
      var active = document.activeElement;

      // Recover when host code moved focus outside the dialog.
      if (!this.modal.contains(active)) {
        e.preventDefault();
        firstElement.focus({
          preventScroll: true
        });
        return;
      }
      if (e.shiftKey && active === firstElement) {
        e.preventDefault();
        lastElement.focus({
          preventScroll: true
        });
      } else if (!e.shiftKey && active === lastElement) {
        e.preventDefault();
        firstElement.focus({
          preventScroll: true
        });
      }
    }
  }, {
    key: "restoreFocus",
    value: function restoreFocus() {
      var target = this.triggerElement && document.contains(this.triggerElement) && this.triggerElement.isConnected ? this.triggerElement : this.previouslyFocusedElement;
      if (target && document.contains(target)) {
        target.focus({
          preventScroll: true
        });
      }
      this.triggerElement = null;
      this.previouslyFocusedElement = null;
    }

    /* ---------- Open / close ---------- */
  }, {
    key: "openModal",
    value: function openModal(index, triggerElement) {
      var _this5 = this;
      if (this.destroyed || !this.modal) return;
      if (typeof index !== "number" || !Number.isInteger(index)) return;
      var items = this.getItems();
      if (items.length === 0) return;
      if (index < 0 || index >= items.length) return;

      // Single active dialog policy: never let two galleries be open at once.
      if (activeGallery && activeGallery !== this) {
        activeGallery.closeModal({
          immediate: true
        });
      }
      activeGallery = this;
      this.cancelSlide();

      // Reopening while a close transition is pending: cancel the stale close.
      var wasClosing = this.isClosing;
      if (this.isClosing) {
        if (this.closeTimer !== null) {
          clearTimeout(this.closeTimer);
          this.closeTimer = null;
        }
        this.isClosing = false;
        this.modal.classList.add("active");
        this.modal.setAttribute("aria-hidden", "false");
      }
      var wasOpen = this.isOpen;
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
        this.nextFrame(function () {
          if (_this5.destroyed || !_this5.isOpen) return;
          _this5.updateImage();
          _this5.modal.querySelector(".swg-close").focus({
            preventScroll: true
          });
        });
      } else {
        // Already open: treat as navigation to the requested index.
        this.updateImage();
        if (wasClosing) {
          this.modal.querySelector(".swg-close").focus({
            preventScroll: true
          });
        }
      }
    }
  }, {
    key: "closeModal",
    value: function closeModal() {
      var _this6 = this;
      var _ref = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
        _ref$immediate = _ref.immediate,
        immediate = _ref$immediate === void 0 ? false : _ref$immediate;
      if (this.destroyed || !this.isOpen) return;
      var closeImmediately = immediate || prefersReducedMotion();
      if (this.isClosing && !closeImmediately) return;

      // Immediate closure must supersede an existing close transition, and
      // pending image/navigation work must not survive closing or reopening.
      this.clearTimers();
      this.cancelAnimationFrames();
      var finalize = function finalize() {
        _this6.closeTimer = null;
        _this6.isClosing = false;
        _this6.isOpen = false;
        _this6.isAnimating = false;
        if (activeGallery === _this6) {
          activeGallery = null;
        }
        if (_this6.modal) {
          _this6.modal.classList.remove("active");
          _this6.modal.setAttribute("aria-hidden", "true");
          if (_this6.modalImage) {
            _this6.modalImage.classList.remove("slide-left", "slide-right");
          }
        }
        _this6.restoreBodyOverflow();
        _this6.restoreFocus();
      };
      if (closeImmediately) {
        finalize();
        return;
      }
      this.isClosing = true;
      if (this.modalImage) {
        this.modalImage.style.opacity = "0";
      }
      this.closeTimer = this.scheduleTimeout(finalize, this.getTransitionDuration());
    }

    /* ---------- Navigation ---------- */
  }, {
    key: "showPrevious",
    value: function showPrevious() {
      var _this7 = this;
      if (this.destroyed || !this.isOpen || this.isClosing || this.isAnimating) return;
      var items = this.getItems();
      if (items.length <= 1) return;
      this.animateSlide("right", function () {
        _this7.currentIndex = (_this7.currentIndex - 1 + items.length) % items.length;
        _this7.updateImage();
      });
    }
  }, {
    key: "showNext",
    value: function showNext() {
      var _this8 = this;
      if (this.destroyed || !this.isOpen || this.isClosing || this.isAnimating) return;
      var items = this.getItems();
      if (items.length <= 1) return;
      this.animateSlide("left", function () {
        _this8.currentIndex = (_this8.currentIndex + 1) % items.length;
        _this8.updateImage();
      });
    }
  }, {
    key: "animateSlide",
    value: function animateSlide(direction, callback) {
      var _this9 = this;
      if (!this.modalImage) return;
      this.isAnimating = true;
      this.modalImage.classList.add("slide-".concat(direction));
      this.modalImage.style.opacity = "0";
      this.slideTimer = this.scheduleTimeout(function () {
        _this9.slideTimer = null;
        _this9.modalImage.classList.remove("slide-left", "slide-right");
        callback();
        // Slide transition state is decoupled from network loading (F06):
        // navigation is available again as soon as the new source is applied.
        _this9.isAnimating = false;
      }, this.getTransitionDuration());
    }
  }, {
    key: "retryCurrentImage",
    value: function retryCurrentImage() {
      if (this.destroyed || !this.isOpen || this.isClosing) return;
      if (this.errorBox) this.errorBox.hidden = true;
      this.updateImage();
    }
  }, {
    key: "onImageLoad",
    value: function onImageLoad() {
      var _this0 = this;
      if (this.destroyed || !this.isOpen || this.isClosing) return;
      if (!this.modalImage || !this.modalImage.getAttribute("src")) return;
      if (this.errorBox) this.errorBox.hidden = true;
      if (this.loader) this.loader.style.display = "none";
      this.modalImage.classList.remove("slide-left", "slide-right");
      this.nextFrame(function () {
        if (_this0.destroyed || !_this0.isOpen || _this0.isClosing || !_this0.modalImage) return;
        _this0.modalImage.style.opacity = "1";
      });
    }
  }, {
    key: "onImageError",
    value: function onImageError() {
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
  }, {
    key: "updateImage",
    value: function updateImage() {
      if (this.destroyed || !this.modal || !this.isOpen) return;
      var items = this.getItems();
      if (items.length === 0) return;
      if (this.currentIndex < 0 || this.currentIndex >= items.length) {
        this.currentIndex = 0;
      }
      var item = this.getItemData(items[this.currentIndex]);
      var token = ++this.loadToken;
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
        this.counter.textContent = "".concat(this.currentIndex + 1, " / ").concat(items.length);
      }
      this.preloadNeighbors(items);
    }
  }, {
    key: "preloadNeighbors",
    value: function preloadNeighbors(items) {
      if (items.length <= 1) return;
      var current = this.getItemData(items[this.currentIndex]).src;
      var urls = new Set();
      for (var _i2 = 0, _arr2 = [1, -1]; _i2 < _arr2.length; _i2++) {
        var offset = _arr2[_i2];
        var index = (this.currentIndex + offset + items.length) % items.length;
        var src = this.getItemData(items[index]).src;
        if (src && src !== current) {
          urls.add(src);
        }
      }
      urls.forEach(function (url) {
        var preloadImg = new Image();
        preloadImg.src = url;
      });
    }

    /* ---------- Helpers ---------- */
  }, {
    key: "updateButtonVisibility",
    value: function updateButtonVisibility() {
      var hidden = this.items.length <= 1;
      if (this.prevButton) {
        this.prevButton.style.display = hidden ? "none" : "flex";
      }
      if (this.nextButton) {
        this.nextButton.style.display = hidden ? "none" : "flex";
      }
    }
  }, {
    key: "getTransitionDuration",
    value: function getTransitionDuration() {
      if (prefersReducedMotion()) {
        return 0;
      }
      if (this.modalImage) {
        var duration = parseFloat(window.getComputedStyle(this.modalImage).transitionDuration);
        if (!Number.isNaN(duration) && duration >= 0) {
          return duration * 1000 || TRANSITION_FALLBACK_MS;
        }
      }
      return TRANSITION_FALLBACK_MS;
    }
  }, {
    key: "lockBodyScroll",
    value: function lockBodyScroll() {
      if (this.bodyLocked) return;
      this.bodyLocked = true;
      document.body.style.overflow = "hidden";
    }
  }, {
    key: "restoreBodyOverflow",
    value: function restoreBodyOverflow() {
      if (!this.bodyLocked) return;
      this.bodyLocked = false;
      document.body.style.overflow = this.previousBodyOverflow;
    }
  }, {
    key: "scheduleTimeout",
    value: function scheduleTimeout(callback, delay) {
      var _this1 = this;
      var timer = setTimeout(function () {
        if (_this1.destroyed) return;
        callback();
      }, delay);
      return timer;
    }
  }, {
    key: "nextFrame",
    value: function nextFrame(callback) {
      var _this10 = this;
      if (typeof requestAnimationFrame !== "function") {
        callback();
        return;
      }
      var id = requestAnimationFrame(function () {
        _this10.rafIds = _this10.rafIds.filter(function (pending) {
          return pending !== id;
        });
        if (_this10.destroyed) return;
        callback();
      });
      this.rafIds.push(id);
    }
  }, {
    key: "clearTimers",
    value: function clearTimers() {
      if (this.closeTimer !== null) {
        clearTimeout(this.closeTimer);
        this.closeTimer = null;
      }
      this.cancelSlide();
    }
  }, {
    key: "cancelSlide",
    value: function cancelSlide() {
      if (this.slideTimer !== null) {
        clearTimeout(this.slideTimer);
        this.slideTimer = null;
      }
      this.isAnimating = false;
      if (this.modalImage) {
        this.modalImage.classList.remove("slide-left", "slide-right");
      }
    }
  }, {
    key: "cancelAnimationFrames",
    value: function cancelAnimationFrames() {
      if (typeof cancelAnimationFrame === "function") {
        this.rafIds.forEach(function (id) {
          return cancelAnimationFrame(id);
        });
      }
      this.rafIds = [];
    }

    /* ---------- Registry helpers ---------- */
  }], [{
    key: "initAll",
    value: function initAll() {
      initGalleries();
    }
  }, {
    key: "destroyAll",
    value: function destroyAll() {
      destroyAllGalleries();
    }
  }]);
}();
/* ---------- Auto-initialization ---------- */
function initGalleries() {
  if (typeof document === "undefined") return;
  document.querySelectorAll("[data-swg]").forEach(function (gallery) {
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
  Array.from(liveInstances).forEach(function (instance) {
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
/* harmony default export */ const swg = (SenangWebsGallery);

;// ./index.js
// SenangWebs Gallery - Module Entry Point
// Imports the stylesheet for CSS-aware bundlers and exports the class
// plus lifecycle helpers for controlled initialization and teardown.


__webpack_exports__ = __webpack_exports__["default"];
/******/ 	return __webpack_exports__;
/******/ })()
;
});
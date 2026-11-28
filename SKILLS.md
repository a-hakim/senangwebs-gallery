---
name: senangwebs-gallery
description: Responsive, accessible modal image gallery/lightbox with captions, smooth transitions, keyboard and swipe navigation, and counter display.
version: 1.3.14
package: senangwebs-gallery
---

# SenangWebs Gallery (SWG)

## Quick Reference

- **Purpose**: Accessible lightbox image gallery with navigation, captions, keyboard controls, and focus management
- **Entry**: `index.js` (main; imports the stylesheet and exports `SenangWebsGallery` as default and named, its named alias `SWG`, and lifecycle helpers); `src/js/swg.js` → `dist/swg.js`, `dist/swg.min.js`, `dist/swg.css`, `dist/swg.min.css`
- **Global**: `SWG`
- **Dependencies**: none at runtime; the three used icons are vendored from `@bookklik/senangstart-icons` in `src/js/swg.js`
- **Scripts**: `npm run build`, `npm run dev`, `npm test`, `npm run prepack`
- **Node.js (development)**: `^22.12.0 || ^24.0.0 || >=26.0.0` (matches the test tooling)

## Workflow

Work from the repository root. Read `README.md`, `package.json`, and the source files you will touch before editing. Match existing patterns and the `swg-` CSS prefix.

## HTML Data Attributes

| Attribute | Description |
|---|---|
| `data-swg` | Gallery container flag |
| `data-swg-page` | Counter display element (shows current/total) |
| `data-swg-item` | Gallery item (usually an `<a>` wrapping an `<img>`) |
| `data-swg-caption` | Caption text for the item |
| `data-swg-full` | Optional full-size image source override on the `data-swg-item` wrapper |

## JavaScript API

```js
import SenangWebsGallery, { SWG } from "senangwebs-gallery";
// Requires a CSS-aware bundler; not importable in native Node/SSR.
// SWG === SenangWebsGallery: both names refer to the same constructor.

// Galleries auto-initialize from data-swg attributes and re-initialize
// after Turbo/Livewire navigations:
// - turbo:load / turbo:before-cache
// - livewire:navigated / livewire:navigating

new SenangWebsGallery(element)   // idempotent per element
new SWG(element)                 // same constructor and behavior
instance.refresh()               // re-scan after DOM changes
instance.destroy()               // full teardown
SWG.initAll()                    // initialize unclaimed containers
SWG.destroyAll()                 // tear down all live instances
// Both static methods also work on SenangWebsGallery.
```

The browser distributions (`dist/swg.js` and `dist/swg.min.js`) expose the constructor globally as `SWG`. With a script tag, use `new SWG(element)` without an import. Both constructor names require a DOM element argument.

## Focus Areas

- Image collection scanning and modal wiring
- Modal/lightbox: open on click, close on backdrop/empty-space click, close button, or Escape
- Keyboard navigation: left/right arrows for prev/next
- Accessibility: dialog semantics, named controls, focus trapping/restoration, and keyboard-openable items
- Counter display: `data-swg-page` element updated on navigation
- Caption rendering in modal view
- Touch-friendly prev/next controls and horizontal swipe navigation
- Vendored icon subset (see `ICONS` in `src/js/swg.js`; attribution required if extended)
- Responsive image sizing in modal

## Implementation Guidance

- Preserve backward compatibility for all attributes and CSS classes
- Keep `SWG` as an alias of `SenangWebsGallery`, sharing all instance and static methods
- Keep the version comment in `src/css/swg.css` in sync with `package.json`
- Test modal close behavior: Escape key, overlay click, close button
- Verify Enter/Space opens generic gallery items and Tab/Shift+Tab stays within modal controls
- Verify focus returns to the item that opened the modal
- Verify counter updates correctly on prev/next navigation
- Check image loading states (broken images, slow loading)
- Preserve `prefers-reduced-motion` behavior when changing transitions

## Validation

```bash
npm run build
npm pack --dry-run   # rebuilds dist via prepack
npm test             # vitest unit tests
```

Ask the user before running any unit tests, including scripts that run them, unless they have already allowed it in this session.

---
name: senangwebs-gallery
description: Responsive, accessible modal image gallery/lightbox with captions, smooth transitions, keyboard and swipe navigation, and counter display.
version: 1.3.12
package: senangwebs-gallery
---

# SenangWebs Gallery (SWG)

## Quick Reference

- **Purpose**: Accessible lightbox image gallery with navigation, captions, keyboard controls, and focus management
- **Entry**: `index.js` (imports the stylesheet and exports `SenangWebsGallery`)
- **Dependencies**: none at runtime; the three used icons are vendored from `@bookklik/senangstart-icons` in `src/js/swg.js`
- **Scripts**: `npm run build`, `npm run dev`, `npm test`, `npm pack` (rebuilds dist via `prepack`)

## Workflow

Start in `C:\wamp64\www\sw-libraries\senangwebs-gallery`. Read `README.md`, `package.json`, and touched source files. Match existing patterns, CSS prefix `swg-`.

## HTML Data Attributes

| Attribute | Description |
|---|---|
| `data-swg` | Gallery container flag |
| `data-swg-page` | Counter display element (shows current/total) |
| `data-swg-item` | Gallery item (usually an `<a>` wrapping an `<img>`) |
| `data-swg-caption` | Caption text for the item |
| `data-swg-full` | Optional per-item full-size image source override |

## JavaScript API

```js
import SenangWebsGallery from "senangwebs-gallery";
// Requires a CSS-aware bundler; not importable in native Node/SSR.

// Galleries auto-initialize from data-swg attributes and re-initialize
// after Turbo/Livewire navigations:
// - turbo:load / turbo:before-cache
// - livewire:navigated / livewire:navigating

// Programmatic API:
// new SenangWebsGallery(element)  - idempotent per element
// instance.refresh()              - re-scan after DOM changes
// instance.destroy()              - full teardown
// SenangWebsGallery.initAll()     - initialize unclaimed containers
// SenangWebsGallery.destroyAll()  - tear down all live instances
```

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
- Test modal close behavior: Escape key, overlay click, close button
- Verify Enter/Space opens generic gallery items and Tab/Shift+Tab stays within modal controls
- Verify focus returns to the item that opened the modal
- Verify counter updates correctly on prev/next navigation
- Check image loading states (broken images, slow loading)
- Preserve `prefers-reduced-motion` behavior when changing transitions

## Validation

```bash
npm run build
npm test
```

# SenangWebs Gallery (SWG)

SenangWebs Gallery (SWG) is a lightweight JavaScript library that provides a modern, responsive modal image gallery with smooth transitions and intuitive navigation. With minimal setup, you can transform your image collections into an engaging gallery experience, complete with captions and keyboard controls.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)
[![Built with SenangStart Icons](https://img.shields.io/badge/Built%20with-SenangStart%20Icons-2563EB.svg)](https://github.com/bookklik-technologies/senangstart-icons)

| example 1                                                                                                     | example 2                                                                                                     |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| ![SenangWebs Preview 1](https://raw.githubusercontent.com/a-hakim/senangwebs-gallery/master/swg_preview1.png) | ![SenangWebs Preview 2](https://raw.githubusercontent.com/a-hakim/senangwebs-gallery/master/swg_preview2.png) |

## Features

- Easy to integrate with existing projects
- Responsive modal gallery with smooth transitions
- Support for image captions
- Keyboard navigation support (arrow keys and escape)
- Accessible dialog semantics, named controls, and focus management
- Counter display option for tracking image position
- Touch-friendly navigation controls
- Reduced-motion support
- Customizable via data attributes
- Framework-friendly lifecycle (Turbo, Livewire, and other SPA navigations)
- The browser distribution embeds the three icons it uses (vendored from
  [SenangStart Icons](https://github.com/bookklik-technologies/senangstart-icons));
  the npm package has no runtime dependencies
- Works on all modern browsers

## Installation

### Using npm

```bash
npm install senangwebs-gallery
```

The package entry (`index.js`) imports the stylesheet and exports the
`SenangWebsGallery` class (default and named exports) and its named `SWG`
alias for CSS-aware bundlers. Native Node/SSR imports are not supported; in
SSR frameworks (Next.js, Nuxt) import it inside a client-only component or
initialize it from a browser lifecycle hook.

### Using a CDN

You can include SenangWebs Gallery directly in your HTML file using unpkg.
Pin a specific version and use the minified distribution in production:

```html
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-gallery@1.3.12/dist/swg.min.css"
/>
<script src="https://unpkg.com/senangwebs-gallery@1.3.12/dist/swg.min.js"></script>
```

## Usage

1. Include the SWG CSS and JavaScript files in your HTML:

```html
<!-- If installed via npm -->
<link rel="stylesheet" href="path/to/swg.css" />
<script src="path/to/swg.js"></script>

<!-- Or if using unpkg -->
<link
  rel="stylesheet"
  href="https://unpkg.com/senangwebs-gallery@latest/dist/swg.css"
/>
<script src="https://unpkg.com/senangwebs-gallery@latest/dist/swg.js"></script>
```

2. Create your gallery structure using data attributes:

```html
<div data-swg data-swg-page>
  <div data-swg-item data-swg-full="path/to/image1.jpg" data-swg-caption="Beautiful sunset">
    <img src="path/to/thumbnail1.jpg" alt="Sunset" />
  </div>
  <div data-swg-item data-swg-caption="Mountain view">
    <img src="path/to/image2.jpg" alt="Mountain" />
  </div>
  <div data-swg-item data-swg-caption="Ocean waves">
    <img src="path/to/image3.jpg" alt="Ocean" />
  </div>
</div>
```

The gallery will automatically initialize when the page loads.

## Data Attributes

Configure your gallery using these data attributes:

- `data-swg`: Marks the container element as a gallery
- `data-swg-page`: Enables the counter display showing current image position (e.g., "2 / 5")
- `data-swg-item`: Marks an element as a gallery item
- `data-swg-caption`: Adds a caption to the image in the modal view
- `data-swg-full`: Optional full-size image source override on the `data-swg-item` wrapper. When omitted, the full-size source is the browser-selected image source (`currentSrc`, which respects `srcset` and `<picture>`), falling back to `src`, then the item’s anchor `href` if no image source is available.

## JavaScript API

Galleries initialize automatically, including after Turbo and Livewire
navigations. For programmatic control, import the class (module usage requires
a CSS-aware bundler):

```js
import SenangWebsGallery from "senangwebs-gallery";

const gallery = new SenangWebsGallery(document.querySelector("[data-swg]"));

gallery.refresh(); // re-scan after adding/removing/replacing items
gallery.destroy(); // full teardown: removes listeners, modal, restores state
```

The named `SWG` alias refers to the same class (`SWG === SenangWebsGallery`)
and supports the same instance and static methods. Both constructors require
a gallery DOM element:

```js
import { SWG } from "senangwebs-gallery";

const gallery = new SWG(document.querySelector("[data-swg]"));
```

When using a script tag, `SWG` is available globally, so you can call
`new SWG(element)` directly.

`SWG.initAll()` (or `SenangWebsGallery.initAll()`) re-initializes unclaimed
`[data-swg]` containers. `SWG.destroyAll()` (or
`SenangWebsGallery.destroyAll()`) tears down every live instance — the same
hooks the library applies automatically on
`turbo:before-cache`, `turbo:load`, `livewire:navigating`, and
`livewire:navigated`.

## Features in Detail

### Navigation

- **Keyboard Controls:**
  - Enter/Space: Open a focused gallery item (Enter only for link items; Space only for non-link, non-button wrappers)
  - Left Arrow: Previous image
  - Right Arrow: Next image
  - Escape: Close modal
  - Tab/Shift+Tab: Move between modal controls
- **Mouse/Touch Controls:**
  - Click on image: Open modal
  - Click on the backdrop or empty space around the image: Close modal
  - Previous/Next buttons: Navigate between images
  - Close button: Exit modal view
  - Swipe left/right: Navigate between images (horizontal swipes only)
- **Image loading:**
  - A loading spinner shows while the full-size image loads
  - Broken images show an accessible error message with a Retry button
  - Navigation stays available while a slow image is loading

### Visual Features

- Smooth transitions between images
- Responsive design that works on all screen sizes
- Optional image counter
- Caption support for detailed image descriptions
- Clean, modern UI with intuitive controls

### Accessibility

- Non-interactive `data-swg-item` elements automatically receive button semantics and keyboard support
- Focus moves to the modal when opened, stays within its controls (wrapping at the ends and recovering if focus moves outside), and returns to the opened item when closed
- Modal controls include accessible names, and the loading, error, and counter states are announced to assistive technology
- Animations are minimized when the user enables reduced-motion preferences; closing and slide transitions complete immediately in that case

## Development

- Development (builds and unit tests) requires Node.js matching `^22.12.0 || ^24.0.0 || >=26.0.0`, consistent with the test tooling
- `npm run build` regenerates `dist/`; `npm test` runs the test suite
- `npm publish` rebuilds `dist/` via the `prepack` script before packaging

## Browser Support

SenangWebs Gallery works on all modern browsers, including:

- Chrome
- Firefox
- Safari
- Edge
- Opera

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE.md](LICENSE.md) file for details.

## Support

If you encounter any issues or have questions, please file an issue on the GitHub repository.

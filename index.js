// SenangWebs Gallery - Module Entry Point
// Imports the stylesheet for CSS-aware bundlers and exports the class
// plus lifecycle helpers for controlled initialization and teardown.
import "./src/css/swg.css";

export {
  default,
  SenangWebsGallery,
  SWG,
  initGalleries,
  destroyAllGalleries,
} from "./src/js/swg.js";

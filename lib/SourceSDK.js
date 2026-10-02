// The source-client seam — scripts import from HERE, never from AlbiSDK.js.
// Bokeh AFI (Médiathèque de Roubaix): unauthenticated single-payload JSON feed.
// See BokehSDK.js for the one real gotcha (duplicate rows per occurrence).

export { createBokehSDK as createSourceSDK } from './BokehSDK.js';

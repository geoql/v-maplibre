/**
 * Worker entry — emitted as `dist/maplibre-worker.js` by `vp pack`.
 *
 * It holds no MapLibre code. The import stays a bare specifier in `dist`, so
 * a dev server resolves it against the `maplibre-gl` the app installs, and
 * the worker is always the same build as the main thread. Do not bundle
 * MapLibre's worker into this file again: a worker built here is fixed to the
 * version of this repo and breaks an app on any other release.
 *
 * Only `vite dev` on Vite 8 loads this file, by its URL (see `pickWorkerUrl`
 * in `src/utils/maplibre-worker-url.ts`). No code imports or references it,
 * so a production build of an app does not include it. It is not exported
 * from the package.
 */
import MapLibreWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs';

// `maplibre-gl` declares its `dist` files free of side effects, so a bundler
// drops an import that nothing uses and emits an empty worker. MapLibre's
// worker starts itself on import; this reference only keeps that import.
Object.assign(self, { MapLibreWorker });

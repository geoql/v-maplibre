/**
 * Worker entry — emitted as `dist/maplibre-worker.js` by `vp pack`.
 *
 * It holds no MapLibre code. The import stays a bare specifier in `dist`, so
 * the app's bundler resolves it against the `maplibre-gl` the app installs,
 * and the worker is always the same build as the main thread. Do not bundle
 * MapLibre's worker into this file again: a worker built here is fixed to the
 * version of this repo and breaks an app on any other release.
 *
 * `src/utils/maplibre-worker-url.ts` references this file with the standard
 * `new Worker(new URL('./maplibre-worker.js', import.meta.url))` syntax. This
 * entry is not exported from the package: it exists only as that target.
 */
import MapLibreWorker from 'maplibre-gl/dist/maplibre-gl-worker.mjs';

// `maplibre-gl` declares its `dist` files free of side effects, so a bundler
// drops an import that nothing uses and emits an empty worker. MapLibre's
// worker starts itself on import; this reference only keeps that import.
Object.assign(self, { MapLibreWorker });

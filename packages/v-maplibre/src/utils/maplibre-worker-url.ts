import { getWorkerUrl, setWorkerUrl } from 'maplibre-gl';

let installed = false;

/** MapLibre's worker file inside the `maplibre-gl` package. */
const PACKAGE_WORKER = 'maplibre-gl/dist/maplibre-gl-worker.mjs';

/** The worker entry this library ships (see `src/maplibre-worker.ts`). */
const SHIPPED_WORKER = 'maplibre-worker.js';

/**
 * Pick the worker URL from what the app's bundler made of the package
 * reference, or `null` to keep MapLibre's default.
 *
 * The worker and the main thread must be the same MapLibre build: struct
 * arrays cross the worker boundary as raw buffers and their layout changes
 * between releases (a 6.19.0 worker next to a 6.20.0 main thread throws
 * `Length of new data is N, which doesn't match current length of M` and the
 * map never loads). So the worker always comes from the `maplibre-gl` the
 * app's bundler resolves for this library — the same copy `VMap` imports —
 * and no worker code is built into this package.
 *
 * `packageUrl` is `new URL('maplibre-gl/dist/maplibre-gl-worker.mjs',
 * import.meta.url)`, the form MapLibre documents. It is the only worker
 * reference in this package, so a bundler emits one worker file. It ends in
 * one of three states:
 *
 * 1. Resolved. Vite (build, and dev on Vite 7), webpack 5 and rspack resolve
 *    the package path: the URL is an emitted asset or the file inside
 *    `node_modules/maplibre-gl`. Use it.
 * 2. Rewritten but not resolved. Vite 8 dev pre-bundles this library into
 *    another folder and rewrites the URL to the library's real `dist` folder,
 *    read as a relative path: `<dist>/maplibre-gl/dist/maplibre-gl-worker.mjs`.
 *    That file does not exist, but `<dist>/maplibre-worker.js` does. It only
 *    imports MapLibre's worker, and the dev server resolves that import. Use
 *    it.
 * 3. Untouched (no bundler, import map). The URL is relative to the running
 *    module. MapLibre then finds its worker next to its own module, so keep
 *    its default.
 */
export function pickWorkerUrl(
  packageUrl: string,
  moduleUrl: string,
): string | null {
  const packagePath = stripQuery(packageUrl);
  const isEmittedAsset = !packagePath.endsWith(`/${PACKAGE_WORKER}`);
  const isPackageFile = packagePath.endsWith(`/node_modules/${PACKAGE_WORKER}`);
  if (isEmittedAsset || isPackageFile) return packageUrl;

  const modulePath = stripQuery(moduleUrl);
  const moduleDir = modulePath.slice(0, modulePath.lastIndexOf('/') + 1);
  const libraryDir = packagePath.slice(0, -PACKAGE_WORKER.length);
  return libraryDir === moduleDir ? null : libraryDir + SHIPPED_WORKER;
}

function stripQuery(url: string): string {
  return url.split(/[?#]/)[0] ?? url;
}

/**
 * Point MapLibre GL v6 at the worker of the app's own `maplibre-gl`.
 *
 * Why: v6 computes its worker URL at runtime, next to its own module. Inside
 * a bundle that file does not exist, so the request 404s and the map stays
 * empty (geoql/v-maplibre#160). See `pickWorkerUrl` for how the URL is chosen
 * and why the worker always matches the main thread.
 *
 * `VMap` calls this on mount, so consumers need no setup. A worker URL the
 * consumer already set with `setWorkerUrl()` is kept.
 */
export function installMaplibreWorkerUrl(): void {
  if (installed) return;
  installed = true;
  if (getWorkerUrl()) return;

  const url = pickWorkerUrl(
    new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href,
    import.meta.url,
  );
  if (url) setWorkerUrl(url);
}

import { getWorkerUrl, setWorkerUrl } from 'maplibre-gl';

let installed = false;

/** MapLibre's worker file inside the `maplibre-gl` package. */
const PACKAGE_WORKER = 'maplibre-gl/dist/maplibre-gl-worker.mjs';

/** The worker entry this library ships (see `src/maplibre-worker.ts`). */
const SHIPPED_WORKER = 'maplibre-worker.js';

/**
 * Pick the worker URL that a bundler resolved, or `null` when none did.
 *
 * The worker and the main thread must be the same MapLibre build: struct
 * arrays cross the worker boundary as raw buffers and their layout changes
 * between releases (a 6.19.0 worker next to a 6.20.0 main thread throws
 * `Length of new data is N, which doesn't match current length of M` and the
 * map never loads). Both candidates therefore come from the `maplibre-gl` the
 * app's bundler resolves for this library — the same copy `VMap` imports —
 * and no worker code is built into this package.
 *
 * - `packageUrl` is `new URL('maplibre-gl/dist/maplibre-gl-worker.mjs',
 *   import.meta.url)`, the form MapLibre documents. Vite (build, and dev on
 *   Vite 7), webpack 5 and rspack resolve the package path and emit the file.
 *   Vite 8 dev does not: its dependency pre-bundler reads the specifier as a
 *   path relative to this package. Without a bundler it stays relative too.
 *   Both leave `…/<some folder>/maplibre-gl/dist/maplibre-gl-worker.mjs`,
 *   where the folder is not `node_modules`.
 * - `shippedUrl` is the standard `new Worker(new URL('./maplibre-worker.js',
 *   import.meta.url))` reference to this library's worker entry, which only
 *   imports MapLibre's worker. Vite 8 dev serves that entry and resolves its
 *   import. Without a bundler it stays the plain file next to this module,
 *   whose bare import a worker cannot resolve.
 *
 * With no bundler MapLibre finds its worker next to its own module, so `null`
 * (keep MapLibre's default) is correct there.
 */
export function pickWorkerUrl(
  packageUrl: string,
  shippedUrl: string,
  moduleUrl: string,
): string | null {
  const packagePath = stripQuery(packageUrl);
  const isEmittedAsset = !packagePath.endsWith(`/${PACKAGE_WORKER}`);
  const isPackageFile = packagePath.endsWith(`/node_modules/${PACKAGE_WORKER}`);
  if (isEmittedAsset || isPackageFile) return packageUrl;

  const modulePath = stripQuery(moduleUrl);
  const unresolved =
    modulePath.slice(0, modulePath.lastIndexOf('/') + 1) + SHIPPED_WORKER;
  return shippedUrl === unresolved ? null : shippedUrl;
}

function stripQuery(url: string): string {
  return url.split(/[?#]/)[0] ?? url;
}

/**
 * The URL a bundler gives the worker entry of this library.
 *
 * Bundlers find a worker by the exact `new Worker(new URL(...))` syntax and
 * build the file together with its imports. MapLibre takes a URL, not a
 * thread, so a stand-in class receives the URL and no thread starts.
 */
function shippedWorkerUrl(): string {
  let href = '';
  class UrlCapture extends EventTarget implements Worker {
    onmessage = null;
    onmessageerror = null;
    onerror = null;
    constructor(url: string | URL) {
      super();
      href = String(url);
    }
    postMessage(): void {}
    terminate(): void {}
  }
  const nativeWorker = globalThis.Worker;
  globalThis.Worker = UrlCapture;
  try {
    void new Worker(new URL('./maplibre-worker.js', import.meta.url), {
      type: 'module',
    });
  } finally {
    globalThis.Worker = nativeWorker;
  }
  return href;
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
    shippedWorkerUrl(),
    import.meta.url,
  );
  if (url) setWorkerUrl(url);
}

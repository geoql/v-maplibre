/**
 * Worker guard for PR #205 (worker / main-thread version skew).
 *
 * The MapLibre worker must come from the `maplibre-gl` the app installs, so
 * this package may not ship any MapLibre worker code. This script fails when:
 *
 * 1. `dist/maplibre-worker.js` holds bundled MapLibre code, or no longer
 *    imports MapLibre's worker as a bare specifier.
 * 2. The package worker reference is not in `dist` in the exact syntax that
 *    bundlers detect. A minifier that moves the specifier into a variable
 *    makes the reference invisible to every bundler, and the map stops
 *    loading.
 * 3. `dist` references the worker entry in a form that bundlers detect
 *    (`new Worker(new URL('./maplibre-worker.js', import.meta.url))` or an
 *    asset URL). An app's bundler then builds a second copy of MapLibre's
 *    worker, and Nuxt preloads both copies on every page.
 * 4. No chunk names the worker entry, so the `vite dev` path on Vite 8 has
 *    no file to load.
 *
 * Usage: `node scripts/verify-worker-url.ts [distDir]` (default `dist`).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const PACKAGE_WORKER = 'maplibre-gl/dist/maplibre-gl-worker.mjs';
const WORKER_ENTRY = 'maplibre-worker.js';
/** MapLibre stamps this into the license header of every file it ships. */
const MAPLIBRE_CODE = 'maplibre-gl-js/blob/v';
/** The entry is one import and one statement; 2 kB is far above that. */
const MAX_ENTRY_BYTES = 2048;

// Copied from Vite (`assetImportMetaUrl.ts`, `workerImportMetaUrl.ts`), the
// strictest of the supported bundlers: it finds both references by regex.
const ASSET_URL_RE =
  /\bnew\s+URL\s*\(\s*('[^']+'|"[^"]+"|`[^`]+`)\s*,\s*import\.meta\.url\s*(?:,\s*)?\)/g;
const WORKER_URL_RE =
  /\bnew\s+(?:Worker|SharedWorker)\s*\(\s*new\s+URL\s*\(\s*('[^']+'|"[^"]+"|`[^`]+`)\s*,\s*import\.meta\.url\s*(?:,\s*)?\)/g;

const dist = resolve(process.argv[2] ?? 'dist');
const entryPath = join(dist, WORKER_ENTRY);

if (!existsSync(entryPath)) {
  console.error(
    `[verify-worker-url] missing ${entryPath}: build the library first.`,
  );
  process.exit(2);
}

const failures: string[] = [];

const entry = readFileSync(entryPath, 'utf8');
if (entry.includes(MAPLIBRE_CODE) || entry.length > MAX_ENTRY_BYTES) {
  failures.push(
    `${WORKER_ENTRY} holds bundled MapLibre code (${entry.length} bytes). It must only import "${PACKAGE_WORKER}".`,
  );
}
const importsPackageWorker = [
  ...entry.matchAll(/(?:from|import)\s*(["'`])([^"'`]+)\1/g),
].some((match) => match[2] === PACKAGE_WORKER);
if (!importsPackageWorker) {
  failures.push(
    `${WORKER_ENTRY} does not import "${PACKAGE_WORKER}" as a bare specifier.`,
  );
}

const specifiers = (code: string, re: RegExp): string[] =>
  [...code.matchAll(re)].map((match) => (match[1] ?? '').slice(1, -1));

const chunks = readdirSync(dist)
  .filter((name) => name.endsWith('.js') && name !== WORKER_ENTRY)
  .map((name) => readFileSync(join(dist, name), 'utf8'));

if (
  !chunks.some((code) =>
    specifiers(code, ASSET_URL_RE).includes(PACKAGE_WORKER),
  )
) {
  failures.push(
    `no chunk holds \`new URL('${PACKAGE_WORKER}', import.meta.url)\` in a form bundlers detect.`,
  );
}
const referencesEntry = (code: string): boolean =>
  [...specifiers(code, WORKER_URL_RE), ...specifiers(code, ASSET_URL_RE)].some(
    (specifier) => specifier.endsWith(WORKER_ENTRY),
  );
if (chunks.some(referencesEntry)) {
  failures.push(
    `a chunk references ${WORKER_ENTRY} with \`new URL(..., import.meta.url)\`. An app's bundler would build a second MapLibre worker from it.`,
  );
}
if (!chunks.some((code) => code.includes(WORKER_ENTRY))) {
  failures.push(
    `no chunk names ${WORKER_ENTRY}: the Vite 8 dev path cannot find the worker entry.`,
  );
}

if (failures.length > 0) {
  console.error('[verify-worker-url] FAIL:');
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(
  `[verify-worker-url] PASS: ${WORKER_ENTRY} is ${entry.length} bytes with no MapLibre code; dist holds one bundler-detectable worker reference.`,
);

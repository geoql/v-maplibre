import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Guard: an example must not let loaders.gl download a worker from unpkg.com.
 *
 * loaders.gl parses MVT and terrain tiles in a web worker and, by default,
 * fetches that worker from `https://unpkg.com/@loaders.gl/<module>/...`. A page
 * that uses one of these layers must pass the worker file of the installed
 * npm package through `load-options`.
 */
const WORKER_LAYERS = [
  {
    tag: '<VLayerDeckglMVT',
    workerImport: "from '@loaders.gl/mvt/mvt-worker.js?url'",
  },
  {
    tag: '<VLayerDeckglTerrain',
    workerImport: "from '@loaders.gl/terrain/terrain-worker.js?url'",
  },
];

const APP_DIR = resolve(import.meta.dirname, '../../app');

function vueFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return vueFiles(path);
    return entry.name.endsWith('.vue') ? [path] : [];
  });
}

/** The page markup only: the part after the `<script setup>` block. */
function template(source: string): string {
  return source.slice(source.lastIndexOf('</script>'));
}

describe('loaders.gl workers come from npm, not from unpkg.com', () => {
  const files = vueFiles(APP_DIR).map((path) => ({
    name: relative(APP_DIR, path),
    source: readFileSync(path, 'utf8'),
  }));

  it.each(WORKER_LAYERS)(
    'each page with $tag passes its own worker file',
    ({ tag, workerImport }) => {
      const users = files.filter(({ source }) =>
        template(source).includes(tag),
      );
      expect(users.length).toBeGreaterThan(0);

      const missing = users
        .filter(({ source }) => {
          const tagStart = template(source).indexOf(tag);
          const element = template(source).slice(
            tagStart,
            template(source).indexOf('/>', tagStart),
          );
          return (
            !source.includes(workerImport) ||
            !element.includes(':load-options=')
          );
        })
        .map(({ name }) => name);
      expect(missing).toEqual([]);
    },
  );
});

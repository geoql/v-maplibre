import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { mockWorkerUrl } from '../setup';
import { pickWorkerUrl } from '../../src/utils/maplibre-worker-url';

/**
 * The worker must be the same `maplibre-gl` build as the main thread. A
 * 6.19.0 worker next to a 6.20.0 main thread throws `Length of new data is N,
 * which doesn't match current length of M` and the map never loads. So the
 * worker comes from the app's own `maplibre-gl`, through one package
 * reference that the app's bundler resolves.
 *
 * Every `packageUrl` and `moduleUrl` below was read from a real run of the
 * built library in that bundler (app on maplibre-gl 6.20.0, library built
 * against 6.19.0).
 */
describe('pickWorkerUrl', () => {
  it.each([
    {
      bundler: 'Vite 8 build',
      packageUrl:
        'http://localhost:5345/assets/maplibre-gl-worker-B9FtPRkf.mjs',
      moduleUrl: 'http://localhost:5345/assets/index--rHn4T1I.js',
    },
    {
      bundler: 'Vite 7 dev, pre-bundled (npm)',
      packageUrl:
        'http://localhost:5344/node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
      moduleUrl:
        'http://localhost:5344/node_modules/.vite/deps/@geoql_v-maplibre.js?v=3eb75936',
    },
    {
      bundler: 'Vite 7 dev, pre-bundled (pnpm)',
      packageUrl:
        'http://localhost:5349/node_modules/.pnpm/maplibre-gl@6.20.0/node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
      moduleUrl:
        'http://localhost:5349/node_modules/.vite/deps/@geoql_v-maplibre.js?v=1ec1b273',
    },
    {
      bundler: 'webpack 5',
      packageUrl: 'http://localhost:5341/dist/06b4130b47445c9a3df8.mjs',
      moduleUrl: 'file:///app/node_modules/@geoql/v-maplibre/dist/index.js',
    },
    {
      bundler: 'rspack',
      packageUrl: 'http://localhost:5342/dist/1130eef9619b43e5.mjs',
      moduleUrl: 'file:///app/node_modules/@geoql/v-maplibre/dist/index.js',
    },
  ])(
    'uses the worker file of the maplibre-gl package: $bundler',
    ({ packageUrl, moduleUrl }) => {
      expect(pickWorkerUrl(packageUrl, moduleUrl)).toBe(packageUrl);
    },
  );

  // Vite 8 pre-bundles this library into `.vite/deps` and rewrites the
  // package reference to a path inside the library's real `dist` folder,
  // which does not exist. The worker entry in that folder does.
  it.each([
    {
      bundler: 'Vite 8 dev, pre-bundled (npm)',
      packageUrl:
        'http://localhost:5346/node_modules/@geoql/v-maplibre/dist/maplibre-gl/dist/maplibre-gl-worker.mjs',
      moduleUrl:
        'http://localhost:5346/node_modules/.vite/deps/@geoql_v-maplibre.js?v=3eb75936',
      expected:
        'http://localhost:5346/node_modules/@geoql/v-maplibre/dist/maplibre-worker.js',
    },
    {
      bundler: 'Vite 8 dev, pre-bundled (pnpm)',
      packageUrl:
        'http://localhost:5348/node_modules/.pnpm/@geoql+v-maplibre@4.0.1_vue@3.5.46/node_modules/@geoql/v-maplibre/dist/maplibre-gl/dist/maplibre-gl-worker.mjs',
      moduleUrl:
        'http://localhost:5348/node_modules/.vite/deps/@geoql_v-maplibre.js?v=77aa01c2',
      expected:
        'http://localhost:5348/node_modules/.pnpm/@geoql+v-maplibre@4.0.1_vue@3.5.46/node_modules/@geoql/v-maplibre/dist/maplibre-worker.js',
    },
  ])(
    'uses the worker entry in the dist folder of this library: $bundler',
    ({ packageUrl, moduleUrl, expected }) => {
      expect(pickWorkerUrl(packageUrl, moduleUrl)).toBe(expected);
    },
  );

  // With an import map and no bundler, the reference stays relative to the
  // running module. MapLibre finds its worker next to its own module.
  it('picks nothing without a bundler, so MapLibre keeps its default', () => {
    expect(
      pickWorkerUrl(
        'http://localhost:5351/node_modules/@geoql/v-maplibre/dist/maplibre-gl/dist/maplibre-gl-worker.mjs',
        'http://localhost:5351/node_modules/@geoql/v-maplibre/dist/index.js',
      ),
    ).toBeNull();
  });
});

describe('installMaplibreWorkerUrl', () => {
  beforeEach(() => {
    mockWorkerUrl.value = '';
    vi.resetModules();
  });

  it('keeps a worker URL the consumer already set', async () => {
    mockWorkerUrl.value = 'https://cdn.example.com/custom-worker.mjs';
    const { installMaplibreWorkerUrl } =
      await import('../../src/utils/maplibre-worker-url');

    installMaplibreWorkerUrl();

    expect(mockWorkerUrl.value).toBe(
      'https://cdn.example.com/custom-worker.mjs',
    );
  });

  // Vitest runs the source through Vite's own transform, like `vite dev` on
  // a dependency that is not pre-bundled: Vite resolves the package path.
  it('points MapLibre at the worker file of the installed maplibre-gl', async () => {
    const { installMaplibreWorkerUrl } =
      await import('../../src/utils/maplibre-worker-url');

    installMaplibreWorkerUrl();

    expect(mockWorkerUrl.value).toMatch(
      /\/node_modules\/maplibre-gl\/dist\/maplibre-gl-worker\.mjs$/,
    );
  });

  it('installs only once', async () => {
    const { installMaplibreWorkerUrl } =
      await import('../../src/utils/maplibre-worker-url');

    installMaplibreWorkerUrl();
    mockWorkerUrl.value = '';
    installMaplibreWorkerUrl();

    expect(mockWorkerUrl.value).toBe('');
  });
});

/**
 * The package must not fix the app to one MapLibre release. An exact version
 * gives an app on any other release a second copy of MapLibre, and a worker
 * built into this package runs the wrong version next to the app's own.
 */
describe('the package leaves the MapLibre version to the app', () => {
  const read = (file: string): string =>
    readFileSync(join(import.meta.dirname, '../..', file), 'utf8');

  it('depends on maplibre-gl with a caret range, in package.json and jsr.json', () => {
    const range = JSON.parse(read('package.json')).dependencies['maplibre-gl'];
    expect(range).toMatch(/^\^\d+\.\d+\.\d+$/);
    expect(JSON.parse(read('jsr.json')).imports['maplibre-gl']).toBe(
      `npm:maplibre-gl@${range}`,
    );
  });

  // A `new Worker(new URL(...))` reference to the worker entry makes an app's
  // bundler build a second copy of MapLibre's worker (556 kB in a Nuxt build,
  // and Nuxt preloads it on every page).
  it('holds one worker reference, and it is the package file', () => {
    const source = read('src/utils/maplibre-worker-url.ts').replace(
      /\/\*[\s\S]*?\*\/|\/\/.*$/gm,
      '',
    );
    const references = [...source.matchAll(/new URL\(\s*'([^']+)'/g)].map(
      (match) => match[1],
    );
    expect(references).toEqual(['maplibre-gl/dist/maplibre-gl-worker.mjs']);
    expect(source).not.toMatch(/new Worker\(/);
  });
});

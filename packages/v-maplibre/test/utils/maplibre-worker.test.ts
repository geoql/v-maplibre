import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { mockWorkerUrl } from '../setup';
import { pickWorkerUrl } from '../../src/utils/maplibre-worker-url';

/**
 * The worker must be the same `maplibre-gl` build as the main thread. A
 * 6.19.0 worker next to a 6.20.0 main thread throws `Length of new data is N,
 * which doesn't match current length of M` and the map never loads. So the
 * worker comes from the app's own `maplibre-gl`, through one of two
 * references that the app's bundler resolves.
 *
 * The worker URLs below were read from real runs of the built library in
 * each bundler (app on maplibre-gl 6.20.0, library built against 6.19.0); in
 * each run the map loaded with a 6.20.0 worker. The module URLs have the form
 * that bundler gives `import.meta.url`.
 */
describe('pickWorkerUrl', () => {
  it.each([
    {
      bundler: 'Vite 8 build',
      packageUrl:
        'http://localhost:5345/assets/maplibre-gl-worker-B9FtPRkf.mjs',
      shippedUrl: 'http://localhost:5345/assets/maplibre-worker-AFKn0y2d.js',
      moduleUrl: 'http://localhost:5345/assets/index--rHn4T1I.js',
      expected: 'http://localhost:5345/assets/maplibre-gl-worker-B9FtPRkf.mjs',
    },
    {
      bundler: 'Vite 7 dev, pre-bundled (npm)',
      packageUrl:
        'http://localhost:5344/node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
      shippedUrl:
        'http://localhost:5344/node_modules/.vite/deps/maplibre-worker.js?worker_file&type=module',
      moduleUrl:
        'http://localhost:5344/node_modules/.vite/deps/@geoql_v-maplibre.js?v=3eb75936',
      expected:
        'http://localhost:5344/node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
    },
    {
      bundler: 'Vite 7 dev, pre-bundled (pnpm)',
      packageUrl:
        'http://localhost:5349/node_modules/.pnpm/maplibre-gl@6.20.0/node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
      shippedUrl:
        'http://localhost:5349/node_modules/.vite/deps/maplibre-worker.js?worker_file&type=module',
      moduleUrl:
        'http://localhost:5349/node_modules/.vite/deps/@geoql_v-maplibre.js?v=1ec1b273',
      expected:
        'http://localhost:5349/node_modules/.pnpm/maplibre-gl@6.20.0/node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs',
    },
    {
      bundler: 'webpack 5',
      packageUrl: 'http://localhost:5341/dist/06b4130b47445c9a3df8.mjs',
      shippedUrl: 'http://localhost:5341/dist/650.mjs',
      moduleUrl: 'file:///app/node_modules/@geoql/v-maplibre/dist/index.js',
      expected: 'http://localhost:5341/dist/06b4130b47445c9a3df8.mjs',
    },
    {
      bundler: 'rspack',
      packageUrl: 'http://localhost:5342/dist/1130eef9619b43e5.mjs',
      shippedUrl: 'http://localhost:5342/dist/631.mjs',
      moduleUrl: 'file:///app/node_modules/@geoql/v-maplibre/dist/index.js',
      expected: 'http://localhost:5342/dist/1130eef9619b43e5.mjs',
    },
  ])(
    'uses the worker file of the maplibre-gl package: $bundler',
    ({ packageUrl, shippedUrl, moduleUrl, expected }) => {
      expect(pickWorkerUrl(packageUrl, shippedUrl, moduleUrl)).toBe(expected);
    },
  );

  // Vite 8 pre-bundles dependencies and reads the package specifier as a path
  // inside this library, which does not exist. The worker entry does.
  it.each([
    {
      bundler: 'Vite 8 dev, pre-bundled (npm)',
      packageUrl:
        'http://localhost:5346/node_modules/@geoql/v-maplibre/dist/maplibre-gl/dist/maplibre-gl-worker.mjs',
      shippedUrl:
        'http://localhost:5346/node_modules/@geoql/v-maplibre/dist/maplibre-worker.js?worker_file&type=module',
      moduleUrl:
        'http://localhost:5346/node_modules/.vite/deps/@geoql_v-maplibre.js?v=3eb75936',
    },
    {
      bundler: 'Vite 8 dev, pre-bundled (pnpm)',
      packageUrl:
        'http://localhost:5348/node_modules/.pnpm/@geoql+v-maplibre@file+..+..+geoql-v-maplibre-4.0.1.tgz_vue@3.5.46/node_modules/@geoql/v-maplibre/dist/maplibre-gl/dist/maplibre-gl-worker.mjs',
      shippedUrl:
        'http://localhost:5348/node_modules/.pnpm/@geoql+v-maplibre@file+..+..+geoql-v-maplibre-4.0.1.tgz_vue@3.5.46/node_modules/@geoql/v-maplibre/dist/maplibre-worker.js?worker_file&type=module',
      moduleUrl:
        'http://localhost:5348/node_modules/.vite/deps/@geoql_v-maplibre.js?v=77aa01c2',
    },
  ])(
    'uses the worker entry of this library: $bundler',
    ({ packageUrl, shippedUrl, moduleUrl }) => {
      expect(pickWorkerUrl(packageUrl, shippedUrl, moduleUrl)).toBe(shippedUrl);
    },
  );

  // With an import map and no bundler, MapLibre finds its worker next to its
  // own module. Both references stay plain relative paths, which do not load.
  it('picks nothing without a bundler, so MapLibre keeps its default', () => {
    expect(
      pickWorkerUrl(
        'http://localhost:5351/node_modules/@geoql/v-maplibre/dist/maplibre-gl/dist/maplibre-gl-worker.mjs',
        'http://localhost:5351/node_modules/@geoql/v-maplibre/dist/maplibre-worker.js',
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

  it('puts the native Worker back after it reads the worker entry URL', async () => {
    class NativeWorker {}
    vi.stubGlobal('Worker', NativeWorker);
    const { installMaplibreWorkerUrl } =
      await import('../../src/utils/maplibre-worker-url');

    installMaplibreWorkerUrl();

    expect(globalThis.Worker).toBe(NativeWorker);
    vi.unstubAllGlobals();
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
});

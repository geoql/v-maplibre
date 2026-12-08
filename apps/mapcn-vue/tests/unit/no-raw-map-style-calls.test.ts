import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Guard for Rule #2: an example changes the map style only through the
 * components and props of @geoql/v-maplibre. It does not call the MapLibre
 * style methods itself: a direct call is lost after `map.setStyle()` and can
 * run before the style is parsed.
 *
 * The code samples that a page shows to the reader are not checked here: a
 * sample is a string in a template literal, and this guard removes those.
 */
const APP_DIR = resolve(import.meta.dirname, '../../app');

/** Style methods of a MapLibre map, with what to use in their place. */
const RAW_CALLS: readonly { call: RegExp; use: string }[] = [
  {
    call: /\.setLayoutProperty\(/,
    use: 'a layer component prop, or `basemap-labels` on VMap',
  },
  {
    call: /\.setPaintProperty\(/,
    use: 'the `layer` prop of a layer component',
  },
  { call: /\.addSource\(/, use: 'the `source` prop of a layer component' },
  {
    call: /\.removeSource\(/,
    use: 'a layer component (it removes its source)',
  },
  {
    call: /\bmap(?:Ref)?(?:\.value)?\??\.(?:addLayer|removeLayer)\(/,
    use: 'VLayerMaplibreGeojson, Vector, Raster or Custom',
  },
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|vue)$/.test(entry.name) ? [path] : [];
  });
}

/** The source without the template literals that hold a code sample. */
function withoutCodeSamples(source: string): string {
  return source.replace(/`(?:\\.|[^`\\])*`/gs, (literal) =>
    /<template>|@geoql\/v-maplibre|SCRIPT_START/.test(literal) ? '``' : literal,
  );
}

/** Each raw style call in a source text, as "line N: <what to use>". */
export function rawStyleCalls(source: string): string[] {
  return withoutCodeSamples(source)
    .split('\n')
    .flatMap((line, index) =>
      RAW_CALLS.filter(({ call }) => call.test(line)).map(
        ({ use }) => `line ${index + 1}: use ${use}`,
      ),
    );
}

describe('MapLibre style methods in the examples', () => {
  it('are not called by the app code', () => {
    const files = sourceFiles(APP_DIR);
    expect(files.length).toBeGreaterThan(400);

    const found = files.flatMap((path) =>
      rawStyleCalls(readFileSync(path, 'utf8')).map(
        (hit) => `${relative(APP_DIR, path)} ${hit}`,
      ),
    );

    expect(found).toEqual([]);
  });

  it('finds each kind of direct call', () => {
    const source = [
      "map.setLayoutProperty(id, 'visibility', 'none');",
      "mapRef.value?.setPaintProperty('water', 'fill-color', color);",
      "map.addSource('points', { type: 'geojson', data });",
      "map.removeSource('points');",
      "map.addLayer({ id: 'points', type: 'circle', source: 'points' });",
      "map.value.removeLayer('points');",
    ].join('\n');
    expect(rawStyleCalls(source).map((hit) => hit.split(':')[0])).toEqual([
      'line 1',
      'line 2',
      'line 3',
      'line 4',
      'line 5',
      'line 6',
    ]);
  });

  it('does not flag a deck.gl layer registry or a code sample', () => {
    const source = [
      'const { addLayer, removeLayer } = useDeckLayers();',
      'addLayer(layerId, new ScatterplotLayer(props));',
      'draw.addLayer(features);',
      'const sample = `<template><VMap /></template> map.addLayer(x)`;',
    ].join('\n');
    expect(rawStyleCalls(source)).toEqual([]);
  });
});

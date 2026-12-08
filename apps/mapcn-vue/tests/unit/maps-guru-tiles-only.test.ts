import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Guard: the maps that the examples draw use maps.guru for every basemap
 * style and every basemap tile source (vector or satellite). No example gets
 * a style or `{z}/{x}/{y}` tiles from another provider.
 *
 * The code samples that a page shows to the reader are not checked here: a
 * sample is a string in a template literal, and this guard removes those.
 */
const APP_DIR = resolve(import.meta.dirname, '../../app');

const ALLOWED_HOSTS = new Set(['maps.guru', 'tiles.maps.guru']);

/** A tile source that is not a basemap, with the reason. */
const ALLOWED_DATA_TILES = [
  // Elevation (terrarium DEM) for the terrain meshes. maps.guru serves vector
  // and satellite tiles; it has no elevation tiles.
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
];

/** Style URLs that only the code samples use (`cartoStyle` of useMapStyle). */
const SAMPLE_ONLY_STYLES = [
  'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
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

describe('basemap styles and tiles of the examples', () => {
  it('come from maps.guru', () => {
    const files = sourceFiles(APP_DIR);
    expect(files.length).toBeGreaterThan(400);

    const found = files.flatMap((path) => {
      const urls =
        withoutCodeSamples(readFileSync(path, 'utf8')).match(
          /https?:\/\/[^\s'"`<>)]+/g,
        ) ?? [];
      return urls
        .filter((url) => url.includes('{z}') || url.includes('style.json'))
        .filter((url) => !ALLOWED_HOSTS.has(new URL(url.split('{')[0]).host))
        .filter((url) => !ALLOWED_DATA_TILES.includes(url))
        .filter((url) => !SAMPLE_ONLY_STYLES.includes(url))
        .map((url) => `${relative(APP_DIR, path)}: ${url}`);
    });
    expect(found).toEqual([]);
  });
});

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * An instance of a map library must live in a `shallowRef`, never in a deep
 * `ref`. A deep `ref` makes `.value` a Vue proxy of the instance: every method
 * runs with `this` = the proxy, every object the instance keeps is wrapped on
 * read, and the library throws when it froze one of them
 * ("'get' on proxy: property 'rgb' is a read-only and non-configurable data
 * property"). This scans the real code and the code sample strings that the
 * example pages show to the reader.
 */
const APP_DIR = resolve(import.meta.dirname, '../../app');

function files(dir: string, extensions: string[]): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path, extensions);
    return extensions.some((extension) => entry.name.endsWith(extension))
      ? [path]
      : [];
  });
}

const sourceFiles = files(APP_DIR, ['.ts', '.vue']);
const name = (path: string): string => relative(APP_DIR, path);

/** `Map as MaplibreMap, SkySpecification` → `MaplibreMap`. */
const MAP_IMPORT = /import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*'maplibre-gl'/g;

/**
 * The names that this file gives to the MapLibre `Map`: `Map`, `maplibregl.Map`
 * or the alias of the import. A file with no `maplibre-gl` import has no `Map`
 * of the library, so a JS `Map<K, V>` collection cannot match.
 */
function mapTypeNames(source: string): string[] {
  if (!/from\s*'maplibre-gl'/.test(source)) return [];
  const names = new Set<string>();
  for (const match of source.matchAll(MAP_IMPORT)) {
    for (const specifier of (match[1] ?? '').split(',')) {
      const [imported, alias] = specifier.trim().split(/\s+as\s+/);
      if (imported?.trim() === 'Map') names.add(alias?.trim() ?? 'Map');
    }
  }
  return [...names];
}

/** Instances of a map library other than the map itself. */
const MAP_LIBRARY_TYPES = [
  'maplibregl\\.Map',
  'Marker',
  'Popup',
  'MapboxOverlay',
  'Deck',
  'TilesRenderer',
  'LidarControl',
  'TerraDraw\\w*',
];

function escapeName(typeName: string): string {
  return typeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** `ref<MaplibreMap | null>(`, `ref<Marker[]>(`, `: Ref<Map | null> = ref(`. */
function deepMapRef(line: string, typeNames: string[]): boolean {
  const types = [...typeNames.map(escapeName), ...MAP_LIBRARY_TYPES].join('|');
  const call = new RegExp(
    String.raw`\bref<\s*(?:${types})\s*(?:\[\])?\s*(?:\|\s*(?:null|undefined))?\s*>`,
  );
  const annotation = new RegExp(
    String.raw`:\s*Ref<\s*(?:${types})\s*(?:\[\])?\s*(?:\|\s*(?:null|undefined))?\s*>\s*=\s*ref\(`,
  );
  return call.test(line) || annotation.test(line);
}

describe('apps/mapcn-vue map library refs', () => {
  it('finds the files', () => {
    expect(sourceFiles.length).toBeGreaterThan(400);
  });

  // Rule: an object of a map library lives in a `shallowRef`, never in a deep
  // `ref`. Real code first; the `CODE_EXAMPLE` strings are scanned too because
  // they teach the reader the same pattern.
  it('hold every map library object in a shallowRef', () => {
    const found = sourceFiles.flatMap((path) => {
      const source = readFileSync(path, 'utf8');
      const typeNames = mapTypeNames(source);
      return source
        .split('\n')
        .map((line, index) => ({ line, number: index + 1 }))
        .filter(({ line }) => deepMapRef(line, typeNames))
        .map(({ line, number }) => `${name(path)}:${number}: ${line.trim()}`);
    });
    expect(found).toEqual([]);
  });
});

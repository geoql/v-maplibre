import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Guard for Rule #6 of the root AGENTS.md: every `.ts` file name in the
 * repository is kebab-case. A `.vue` component is PascalCase, and its test
 * may use the component name (`VMap.test.ts`).
 */
const ROOT = resolve(import.meta.dirname, '../../..');

/** One kebab-case part, or a Nuxt route parameter: `[feed]`, `[...path]`. */
const PART = String.raw`(?:[a-z0-9]+(?:-[a-z0-9]+)*|\[(?:\.\.\.)?[a-z0-9]+(?:-[a-z0-9]+)*\])`;
/** Kebab-case parts joined by dots: `use-map-panel.ts`, `vite.config.ts`, `[row].get.ts`. */
const KEBAB = new RegExp(String.raw`^${PART}(?:\.${PART})*\.(?:ts|mts|cts)$`);
/** A test named after a component: `VMap.test.ts`. */
const COMPONENT_TEST = /^[A-Z][A-Za-z0-9]*\.test\.ts$/;

/** Each file name that breaks the rule. */
export function badFileNames(paths: readonly string[]): string[] {
  return paths.filter((path) => {
    const name = basename(path);
    if (!/\.(?:ts|mts|cts)$/.test(name) || name.endsWith('.d.ts')) return false;
    return !KEBAB.test(name) && !COMPONENT_TEST.test(name);
  });
}

describe('file names', () => {
  it('are kebab-case for every tracked and new .ts file', () => {
    const tracked = execFileSync(
      'git',
      ['ls-files', '--cached', '--others', '--exclude-standard'],
      { cwd: ROOT, encoding: 'utf8' },
    )
      .split('\n')
      // A file deleted or renamed but not yet staged is still in the index.
      .filter((path) => path && existsSync(resolve(ROOT, path)));
    expect(tracked.length).toBeGreaterThan(500);
    expect(badFileNames(tracked)).toEqual([]);
  });

  it('flags a camelCase name and accepts the allowed forms', () => {
    expect(
      badFileNames([
        'src/map/useBasemapLabels.ts',
        'src/layers/deckgl/_shared/deckOverlayContext.ts',
        'src/utils/style-ready.ts',
        'src/index.ts',
        'vite.config.ts',
        'test/map/VMap.test.ts',
        'test/map/basemap-labels.test.ts',
        'src/env.d.ts',
        'server/routes/api/grrr/[row].ts',
        'server/routes/demo-assets/[...path].ts',
        'server/routes/api/[camelParam].ts',
        'src/map/VMap.vue',
      ]),
    ).toEqual([
      'src/map/useBasemapLabels.ts',
      'src/layers/deckgl/_shared/deckOverlayContext.ts',
      'server/routes/api/[camelParam].ts',
    ]);
  });
});

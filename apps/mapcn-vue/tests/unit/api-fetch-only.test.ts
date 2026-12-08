import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Guard: the routes under `/api` and `/demo-assets` answer only a browser
 * that holds an API pass (server/utils/api-pass.ts). `apiFetch` gets the pass
 * and renews it; a plain `$fetch`, `fetch` or `useFetch` to those routes gets
 * a 401 in production. So a file that names one of our API paths may not
 * call the plain fetchers.
 *
 * The code samples that a page shows to the reader are not checked: a sample
 * is a string in a template literal, and this guard removes those.
 */
const APP_DIR = resolve(import.meta.dirname, '../../app');

/** The browser side of the pass itself: it posts to `/api/session`. */
const MECHANICS = ['utils/api-pass.ts', 'utils/api-fetch.ts'];

const OWN_API_PATH = /['"`]\/(?:api|demo-assets)\//;
const PLAIN_FETCHER =
  /(?<![A-Za-z0-9_$.])(?:\$fetch|fetch|useFetch|useLazyFetch)\s*[(<.]/;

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

/** The files that name one of our API paths and also call a plain fetcher. */
function plainFetchersOfOwnApi(files: Record<string, string>): string[] {
  return Object.entries(files)
    .filter(([name]) => !MECHANICS.includes(name))
    .filter(([, source]) => {
      const code = withoutCodeSamples(source);
      return OWN_API_PATH.test(code) && PLAIN_FETCHER.test(code);
    })
    .map(([name]) => name);
}

describe('calls to our own API', () => {
  it('go through apiFetch', () => {
    const paths = sourceFiles(APP_DIR);
    expect(paths.length).toBeGreaterThan(400);
    const files = Object.fromEntries(
      paths.map((path) => [
        relative(APP_DIR, path),
        readFileSync(path, 'utf8'),
      ]),
    );
    expect(plainFetchersOfOwnApi(files)).toEqual([]);

    const withOwnApi = Object.values(files).filter((source) =>
      OWN_API_PATH.test(withoutCodeSamples(source)),
    );
    expect(withOwnApi.length).toBeGreaterThan(10);
  });

  it('the guard sees each plain fetcher and ignores apiFetch and samples', () => {
    const url = "const url = '/api/valhalla?json=1';\n";
    expect(
      plainFetchersOfOwnApi({
        'a.ts': `${url}await $fetch(url);`,
        'b.ts': `${url}await $fetch<Route>(url);`,
        'c.ts': `${url}await fetch(url);`,
        'd.ts': `${url}const { data } = await useFetch(url);`,
        'e.ts': `${url}await $fetch.raw(url);`,
        'f.ts': 'await fetch(`/demo-assets/tiles/a.json`);',
      }),
    ).toEqual(['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts', 'f.ts']);
    expect(
      plainFetchersOfOwnApi({
        'ok.ts': `${url}await apiFetch<Route>(url);`,
        'other-host.ts': "await $fetch('https://example.com/api/x');",
        'sample.ts':
          "const CODE_EXAMPLE = `<template></template> await $fetch('/api/x')`;",
        'utils/api-pass.ts': "await $fetch.raw('/api/session');",
      }),
    ).toEqual([]);
  });
});

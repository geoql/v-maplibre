import { readdirSync, readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Guard: a Markdown link to this site's own origin must not be a plain
 * absolute link.
 *
 * NuxtLink prefetches a link when it comes into view. For an absolute URL on
 * the same host, Nuxt 4.7 then tries to load a page payload for that URL and
 * rejects it, because a payload URL must not have a hostname. The browser
 * console of the deployed site shows `[NUXT_E7001]` and `[NUXT_E7003]`.
 *
 * A link to a page of this site is a relative path (`/`, `/examples`), which
 * also gives client-side navigation. A link to a file that is not a page (the
 * registry JSON) stays absolute and opens in a new tab with
 * `{target="_blank"}`, which turns the prefetch off.
 */
const SITE_ORIGIN = 'https://mapcn-vue.geoql.in';
const CONTENT_DIR = resolve(import.meta.dirname, '../../content');

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
}

describe('links to this site in Markdown content', () => {
  it('are relative, or open in a new tab', () => {
    const escapedOrigin = SITE_ORIGIN.replaceAll('.', String.raw`\.`);
    // `](https://mapcn-vue.geoql.in...)` that is not followed by `{target="_blank"}`.
    const plainAbsoluteLink = new RegExp(
      String.raw`\]\(${escapedOrigin}[^)]*\)(?!\{target="_blank"\})`,
      'g',
    );

    const files = markdownFiles(CONTENT_DIR);
    expect(files.length).toBeGreaterThan(0);

    const found = files.flatMap((path) =>
      [...readFileSync(path, 'utf8').matchAll(plainAbsoluteLink)].map(
        (match) => `${relative(CONTENT_DIR, path)}: ${match[0]}`,
      ),
    );
    expect(found).toEqual([]);
  });
});

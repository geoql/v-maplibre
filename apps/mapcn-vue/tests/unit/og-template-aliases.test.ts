import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

// A social site keeps the image URL of a shared page for months, and the URL
// carries the name of the template. A template that gets a new name must keep
// the old one as an alias, or each of those cards answers 500. No page uses
// the alias, so a cleanup of unused components would delete it: this test
// says why it must stay.
const RETIRED_NAMES: Record<string, string> = {
  // Renamed when the site shell took the template over (22 Nov 2026).
  MapcnDoc: 'SiteDoc',
};

const templates = resolve(import.meta.dirname, '../../app/components/OgImage');

describe('OG image templates', () => {
  it.each(Object.entries(RETIRED_NAMES))(
    'still answer to the retired name %s',
    (retired, current) => {
      const file = resolve(templates, `${retired}.satori.vue`);
      expect(existsSync(file)).toBe(true);
      expect(readFileSync(file, 'utf8')).toContain(`<${current} />`);
    },
  );
});

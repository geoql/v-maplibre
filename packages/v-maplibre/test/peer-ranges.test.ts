import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Every peer that the library also installs for its own tests must accept the
 * version it installs. Otherwise a consumer who follows the docs (`pnpm add
 * apache-arrow` gives the latest) gets an unmet-peer warning for a version
 * the library is tested with.
 */
const pkg = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '../package.json'), 'utf8'),
) as {
  peerDependencies: Record<string, string>;
  devDependencies: Record<string, string>;
};

type Version = [number, number, number];

function parse(version: string): Version {
  const [major = 0, minor = 0, patch = 0] = version
    .replace(/^[\^~=v]+/, '')
    .split('.')
    .map((part) => Number.parseInt(part, 10));
  return [major, minor, patch];
}

function compare(a: Version, b: Version): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** The forms the library uses: `^x.y.z`, `>=x.y.z`, an exact version, joined by `||`. */
export function satisfies(version: string, range: string): boolean {
  const v = parse(version);
  return range.split('||').some((part) => {
    const term = part.trim();
    const base = parse(term);
    if (term.startsWith('>=')) return compare(v, parse(term.slice(2))) >= 0;
    if (term.startsWith('^')) {
      if (compare(v, base) < 0) return false;
      if (base[0] > 0) return v[0] === base[0];
      if (base[1] > 0) return v[0] === 0 && v[1] === base[1];
      return v[0] === 0 && v[1] === 0 && v[2] === base[2];
    }
    return compare(v, base) === 0;
  });
}

describe('peer ranges', () => {
  it('accept the version the library installs for its own tests', () => {
    const wrong = Object.entries(pkg.peerDependencies).flatMap(
      ([name, range]) => {
        const installed = pkg.devDependencies[name];
        if (!installed || satisfies(installed, range)) return [];
        return [`${name}: peer ${range} does not accept ${installed}`];
      },
    );
    expect(wrong).toEqual([]);
  });

  it('reads the range forms the library uses', () => {
    expect(satisfies('^21.2.0', '^17.0.0')).toBe(false);
    expect(satisfies('^21.2.0', '^17.0.0 || ^21.0.0')).toBe(true);
    expect(satisfies('0.22.0', '^0.21.2 || ^0.22.0')).toBe(true);
    expect(satisfies('0.23.0', '^0.21.2 || ^0.22.0')).toBe(false);
    expect(satisfies('^0.187.0', '>=0.186.0')).toBe(true);
    expect(satisfies('^0.185.0', '>=0.186.0')).toBe(false);
    expect(satisfies('^9.2.0', '^9.3.0')).toBe(false);
  });
});

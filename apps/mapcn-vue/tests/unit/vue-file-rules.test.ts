import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

/**
 * Guards for the rules of `apps/mapcn-vue/AGENTS.md` that the linter and the
 * type checker do not see.
 */
const APP_DIR = resolve(import.meta.dirname, '../../app');
const COMPONENTS_DIR = join(APP_DIR, 'components');
const MAX_LINES = 100;

function files(dir: string, extensions: string[]): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path, extensions);
    return extensions.some((extension) => entry.name.endsWith(extension))
      ? [path]
      : [];
  });
}

const vueFiles = files(APP_DIR, ['.vue']);
const name = (path: string): string => relative(APP_DIR, path);

/** The part of a `.vue` file after its script block. */
function templateOf(source: string): string {
  const end = source.lastIndexOf('</script>');
  return end === -1 ? source : source.slice(end);
}

function words(text: string): string[] {
  return text.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z0-9]+/g) ?? [];
}

/**
 * The name that Nuxt gives to an auto-imported component: the words of its
 * folders, then the words of its file, without the words that both share.
 * `components/examples/drone-c2/UnitsList.vue` is `ExamplesDroneC2UnitsList`.
 */
function nuxtName(path: string): string {
  const parts = relative(COMPONENTS_DIR, path)
    .replace(/\.client\.vue$|\.server\.vue$|\.vue$/, '')
    .split('/');
  const fileName = parts.pop() ?? '';
  const prefix = parts.flatMap((part) =>
    part.split(/[-_]/).map((word) => word[0]?.toUpperCase() + word.slice(1)),
  );
  const fileWords = words(fileName);
  let overlap = 0;
  for (let size = Math.min(prefix.length, fileWords.length); size > 0; size--) {
    const tail = prefix.slice(-size).join('').toLowerCase();
    const head = fileWords.slice(0, size).join('').toLowerCase();
    if (tail === head) {
      overlap = size;
      break;
    }
  }
  return prefix.join('') + fileWords.slice(overlap).join('');
}

describe('apps/mapcn-vue .vue files', () => {
  it('finds the files', () => {
    expect(vueFiles.length).toBeGreaterThan(400);
  });

  // Rule #12: split a large file into sub-components and a composable.
  it(`have ${MAX_LINES} lines at most`, () => {
    const tooLong = vueFiles
      .map((path) => ({
        path,
        // A file ends with a newline, so the last element is empty.
        lines: readFileSync(path, 'utf8').split('\n').length - 1,
      }))
      .filter((file) => file.lines > MAX_LINES)
      .map((file) => `${name(file.path)}: ${file.lines} lines`);
    expect(tooLong).toEqual([]);
  });

  // Rule #1: types live in `app/types/<feature>.ts`.
  it('declare no type and no inline props or emits type', () => {
    const inlineType =
      /define(?:Props|Emits)<\{|^\s*(?:export )?(?:interface|type) [A-Z]/m;
    const found = vueFiles
      .filter((path) => inlineType.test(readFileSync(path, 'utf8')))
      .map(name);
    expect(found).toEqual([]);
  });

  // A short tag such as `<UnitsList>` does not resolve: Nuxt registers the
  // component by its path. The type checker does not report it; the browser
  // logs "Failed to resolve component" and the section does not render.
  it('use a sub-component by its auto-import name', () => {
    const componentFiles = files(COMPONENTS_DIR, ['.vue']);
    const autoImportNames = new Set(componentFiles.map(nuxtName));
    // File name → the auto-import names of the files with that name.
    const byFileName = new Map<string, string[]>();
    for (const path of componentFiles) {
      const fileName = (path.split('/').pop() ?? '').replace(
        /\.client\.vue$|\.server\.vue$|\.vue$/,
        '',
      );
      byFileName.set(fileName, [
        ...(byFileName.get(fileName) ?? []),
        nuxtName(path),
      ]);
    }

    const found = vueFiles.flatMap((path) => {
      const source = readFileSync(path, 'utf8');
      const script = source.slice(0, source.length - templateOf(source).length);
      const tags = new Set(
        [...templateOf(source).matchAll(/<([A-Z][A-Za-z0-9]*)[\s/>]/g)].map(
          (match) => match[1] ?? '',
        ),
      );
      return [...tags]
        .filter(
          (tag) =>
            byFileName.has(tag) &&
            !autoImportNames.has(tag) &&
            !new RegExp(String.raw`import[^;]*\b${tag}\b[^;]*from`).test(
              script,
            ),
        )
        .map(
          (tag) =>
            `${name(path)}: <${tag}> must be <${(byFileName.get(tag) ?? []).join('> or <')}>`,
        );
    });
    expect(found).toEqual([]);
  });
});

describe('apps/mapcn-vue reactivity', () => {
  // `reactive()` makes a deep proxy of every object in it. Layer specs,
  // GeoJSON and deck.gl objects must not go to the map through a Vue proxy.
  // Destructure a composable; give a child one computed props object.
  it('has no reactive(), toRefs() or toRef()', () => {
    const found = files(APP_DIR, ['.vue', '.ts']).flatMap((path) =>
      readFileSync(path, 'utf8')
        .split('\n')
        .map((line, index) => ({ line, number: index + 1 }))
        .filter(({ line }) => /\b(?:reactive|toRefs|toRef)\(/.test(line))
        .map(({ line, number }) => `${name(path)}:${number}: ${line.trim()}`),
    );
    expect(found).toEqual([]);
  });
});

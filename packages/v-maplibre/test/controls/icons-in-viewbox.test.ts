import { describe, expect, it } from 'vite-plus/test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * Every icon a control draws fits inside its `viewBox`, stroke included. An
 * `<svg>` clips what it draws to its viewBox (its `overflow` is `hidden`), so
 * a shape that runs to the edge loses the outer half of its stroke: the eye of
 * the layer controls ran from x 0.5 to 15.5 with a 1.25 stroke in a 16-wide
 * box, and its two tips were cut flat on screen.
 *
 * The bounds are read from the markup: every coordinate a path visits,
 * including its curve control points (a cubic curve stays inside the hull of
 * its points, so the check is never too lenient), plus half the stroke width.
 */

const SRC = join(__dirname, '../../src');

function vueFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return vueFiles(path);
    return name.endsWith('.vue') ? [path] : [];
  });
}

interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const attr = (tag: string, name: string): string | null =>
  new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(tag)?.[1] ?? null;

/** The points a path visits (absolute), its control points included. */
function pathPoints(d: string): [number, number][] {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const points: [number, number][] = [];
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let command = '';
  let i = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i]!)) command = tokens[i++]!;
    const rel = command === command.toLowerCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    switch (command.toLowerCase()) {
      case 'm':
      case 'l':
      case 't': {
        x = ox + num();
        y = oy + num();
        if (command.toLowerCase() === 'm') {
          startX = x;
          startY = y;
          command = rel ? 'l' : 'L';
        }
        points.push([x, y]);
        break;
      }
      case 'h':
        x = ox + num();
        points.push([x, y]);
        break;
      case 'v':
        y = oy + num();
        points.push([x, y]);
        break;
      case 'c': {
        for (let k = 0; k < 2; k += 1) points.push([ox + num(), oy + num()]);
        x = ox + num();
        y = oy + num();
        points.push([x, y]);
        break;
      }
      case 's':
      case 'q': {
        points.push([ox + num(), oy + num()]);
        x = ox + num();
        y = oy + num();
        points.push([x, y]);
        break;
      }
      case 'a': {
        const rx = Math.abs(num());
        const ry = Math.abs(num());
        i += 3; // rotation, large-arc and sweep flags
        const fx = x;
        const fy = y;
        x = ox + num();
        y = oy + num();
        // An arc stays within its radius of its two ends.
        for (const [px, py] of [
          [fx, fy],
          [x, y],
        ])
          points.push([px! - rx, py! - ry], [px! + rx, py! + ry]);
        break;
      }
      case 'z':
        x = startX;
        y = startY;
        break;
      default:
        throw new Error(`unknown path command ${command} in ${d}`);
    }
  }
  return points;
}

/** Each shape's box, stroke included, from one `<svg>`'s markup. */
function shapes(svg: string): { shape: string; box: Box }[] {
  const out: { shape: string; box: Box }[] = [];
  for (const match of svg.matchAll(/<(path|circle|rect|line)\b([^>]*)>/g)) {
    const [, kind, tag] = match;
    const stroke =
      attr(tag!, 'stroke') !== null && attr(tag!, 'stroke') !== 'none';
    const half = stroke ? Number(attr(tag!, 'stroke-width') ?? 1) / 2 : 0;
    let pts: [number, number][] = [];
    if (kind === 'path') pts = pathPoints(attr(tag!, 'd') ?? '');
    if (kind === 'circle') {
      const cx = Number(attr(tag!, 'cx'));
      const cy = Number(attr(tag!, 'cy'));
      const r = Number(attr(tag!, 'r'));
      pts = [
        [cx - r, cy - r],
        [cx + r, cy + r],
      ];
    }
    if (kind === 'rect') {
      const rx = Number(attr(tag!, 'x') ?? 0);
      const ry = Number(attr(tag!, 'y') ?? 0);
      pts = [
        [rx, ry],
        [rx + Number(attr(tag!, 'width')), ry + Number(attr(tag!, 'height'))],
      ];
    }
    if (kind === 'line')
      pts = [
        [Number(attr(tag!, 'x1')), Number(attr(tag!, 'y1'))],
        [Number(attr(tag!, 'x2')), Number(attr(tag!, 'y2'))],
      ];
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    out.push({
      shape: `${kind} ${(attr(tag!, 'd') ?? '').slice(0, 24)}`.trim(),
      box: {
        minX: Math.min(...xs) - half,
        minY: Math.min(...ys) - half,
        maxX: Math.max(...xs) + half,
        maxY: Math.max(...ys) + half,
      },
    });
  }
  return out;
}

const icons = vueFiles(SRC).flatMap((file) =>
  [
    ...readFileSync(file, 'utf8').matchAll(
      /<svg\b([\s\S]*?)>([\s\S]*?)<\/svg>/g,
    ),
  ].map((match, index) => ({
    name: `${relative(SRC, file)} #${index + 1}`,
    viewBox: (attr(match[1]!.replace(/\s+/g, ' '), 'viewBox') ?? '')
      .split(/\s+/)
      .map(Number),
    body: match[2]!.replace(/\s+/g, ' '),
  })),
);

describe('control icons', () => {
  it('finds the icons it checks', () => {
    // The eye and eye-off (two components), the panel's two buttons, the
    // time control's play and pause, and three chevrons.
    expect(icons.length).toBeGreaterThanOrEqual(11);
  });

  it.each(icons.map((icon) => [icon.name, icon] as const))(
    '%s fits its viewBox, stroke included',
    (_, icon) => {
      const [x0, y0, w, h] = icon.viewBox;
      expect([x0, y0, w, h].every(Number.isFinite), 'a viewBox').toBe(true);
      const out = shapes(icon.body).filter(
        ({ box }) =>
          box.minX < x0! - 1e-9 ||
          box.minY < y0! - 1e-9 ||
          box.maxX > x0! + w! + 1e-9 ||
          box.maxY > y0! + h! + 1e-9,
      );
      expect(
        out.map(
          ({ shape, box }) =>
            `${shape}: ${box.minX}..${box.maxX} x ${box.minY}..${box.maxY}`,
        ),
      ).toEqual([]);
    },
  );
});

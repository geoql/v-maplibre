import { describe, it, expect } from 'vite-plus/test';
import {
  PROJECTION_HYSTERESIS_ZOOM,
  isProjectionExpression,
  projectionForZoom,
} from '../../src/utils/projection';

/**
 * The globe/mercator switch by zoom is a state machine: the same zoom can ask
 * for either projection, depending on where the camera came from. Every value
 * below is worked out by hand from the rule, not from the implementation:
 *
 *  - `globe` becomes `mercator` at `mercatorAboveZoom`;
 *  - `mercator` becomes `globe` at `mercatorAboveZoom - 0.4`.
 */
describe('projectionForZoom', () => {
  const threshold = 8;

  it('keeps the band at 0.4 zoom', () => {
    expect(PROJECTION_HYSTERESIS_ZOOM).toBe(0.4);
  });

  it('goes to mercator exactly at the threshold', () => {
    expect(projectionForZoom(8, threshold, 'globe')).toBe('mercator');
  });

  it('stays globe below the threshold', () => {
    expect(projectionForZoom(7.99, threshold, 'globe')).toBe('globe');
    expect(projectionForZoom(0, threshold, 'globe')).toBe('globe');
    expect(projectionForZoom(-2, threshold, 'globe')).toBe('globe');
  });

  it('stays mercator above the threshold', () => {
    expect(projectionForZoom(8.01, threshold, 'globe')).toBe('mercator');
    expect(projectionForZoom(14, threshold, 'mercator')).toBe('mercator');
  });

  it('keeps mercator inside the band after a switch', () => {
    // 8 - 0.4 = 7.6 is the return point; everything above it stays mercator.
    expect(projectionForZoom(7.99, threshold, 'mercator')).toBe('mercator');
    expect(projectionForZoom(7.61, threshold, 'mercator')).toBe('mercator');
  });

  it('returns to globe at the bottom of the band', () => {
    expect(projectionForZoom(7.6, threshold, 'mercator')).toBe('globe');
    expect(projectionForZoom(7.59, threshold, 'mercator')).toBe('globe');
    expect(projectionForZoom(2, threshold, 'mercator')).toBe('globe');
  });

  it('answers by where the camera came from, not by the zoom alone', () => {
    // The whole point of the band: one zoom, two answers.
    expect(projectionForZoom(7.8, threshold, 'globe')).toBe('globe');
    expect(projectionForZoom(7.8, threshold, 'mercator')).toBe('mercator');
  });

  it('follows the caller threshold', () => {
    expect(projectionForZoom(6.5, 6, 'globe')).toBe('mercator');
    expect(projectionForZoom(5.6, 6, 'globe')).toBe('globe');
    expect(projectionForZoom(5.6, 6, 'mercator')).toBe('globe');
    expect(projectionForZoom(5.7, 6, 'mercator')).toBe('mercator');
  });

  it('does not oscillate on a one-notch gesture at the threshold', () => {
    // A wheel notch is ~0.25 zoom. Step down 0.25 at a time from the threshold
    // after the switch: nothing may flip back before 7.6.
    let current = projectionForZoom(8, threshold, 'globe');
    expect(current).toBe('mercator');
    const seen: string[] = [];
    for (const zoom of [7.75, 7.5, 7.25, 7]) {
      const next = projectionForZoom(zoom, threshold, current);
      if (next !== current) seen.push(`${current}->${next}@${zoom}`);
      current = next;
    }
    expect(seen).toEqual(['mercator->globe@7.5']);
    expect(current).toBe('globe');
  });
});

describe('isProjectionExpression', () => {
  it('reports a plain type as not an expression', () => {
    expect(isProjectionExpression({ type: 'globe' })).toBe(false);
    expect(isProjectionExpression({ type: 'mercator' })).toBe(false);
    expect(isProjectionExpression({ type: 'vertical-perspective' })).toBe(
      false,
    );
  });

  it('reports a zoom expression as an expression', () => {
    expect(
      isProjectionExpression({
        type: [
          'interpolate',
          ['linear'],
          ['zoom'],
          7.8,
          'vertical-perspective',
          8.2,
          'mercator',
        ],
      }),
    ).toBe(true);
  });

  it('reports a missing projection as not an expression', () => {
    expect(isProjectionExpression(undefined)).toBe(false);
    expect(isProjectionExpression({})).toBe(false);
  });
});

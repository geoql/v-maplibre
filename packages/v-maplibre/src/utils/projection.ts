import type { ProjectionSpecification } from 'maplibre-gl';

/** The two projections `VMap` switches between. */
export type ZoomProjectionType = 'globe' | 'mercator';

/**
 * Width of the zoom band that a globe/mercator switch spans.
 *
 * Without a band the projection flips at a single zoom value. A wheel notch or
 * a pinch tick changes the zoom by more than 0.2, so a map parked on the
 * threshold flips back and forth on every small gesture (each flip rebuilds the
 * projection and reloads every tile). A band wider than one gesture keeps the
 * projection still until the camera has moved away from the threshold.
 */
export const PROJECTION_HYSTERESIS_ZOOM = 0.4;

/**
 * Returns the projection that the zoom asks for, given the projection in use.
 *
 * The state machine is deliberately one value in and one value out: the same
 * input zoom can ask for either projection, because the answer depends on where
 * the camera came from. That is the whole point of the band.
 *
 * - `mercator` stays `mercator` until the zoom drops to
 *   `mercatorAboveZoom - PROJECTION_HYSTERESIS_ZOOM`.
 * - `globe` stays `globe` until the zoom reaches `mercatorAboveZoom`.
 *
 * @param zoom - The current map zoom.
 * @param mercatorAboveZoom - The zoom at which the map becomes mercator.
 * @param current - The projection in use right now.
 * @returns The projection to use at `zoom`.
 */
export function projectionForZoom(
  zoom: number,
  mercatorAboveZoom: number,
  current: ZoomProjectionType,
): ZoomProjectionType {
  if (current === 'mercator') {
    return zoom <= mercatorAboveZoom - PROJECTION_HYSTERESIS_ZOOM
      ? 'globe'
      : 'mercator';
  }
  return zoom >= mercatorAboveZoom ? 'mercator' : 'globe';
}

/**
 * Whether the style's projection is driven by an expression rather than by a
 * plain type name, for example
 * `['interpolate', ['linear'], ['zoom'], 8, 'vertical-perspective', 9, 'mercator']`.
 *
 * The expression form belongs to MapLibre, but `@deck.gl/mapbox` cannot read it:
 * its `getProjection()` throws `Unsupported projection` for anything that is
 * neither `'globe'` nor `'mercator'`, and an expression is an array. The
 * interleaved overlay therefore must not issue its own `setProjection()`, which
 * would delete the expression.
 *
 * @param projection - The value `map.getProjection()` returned.
 * @returns `true` when an expression drives the projection.
 */
export function isProjectionExpression(
  projection: ProjectionSpecification | undefined,
): boolean {
  return Array.isArray(projection?.type);
}

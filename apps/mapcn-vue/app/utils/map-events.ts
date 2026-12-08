import type { MapMouseEvent } from 'maplibre-gl';

/** Longitude and latitude of a map click, as a `[lng, lat]` pair. */
export function lngLatPair(event: MapMouseEvent): [number, number] {
  return [event.lngLat.lng, event.lngLat.lat];
}

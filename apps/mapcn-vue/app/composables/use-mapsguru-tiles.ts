/** The satellite tiles of maps.guru exist up to this zoom. */
export const MAPSGURU_SATELLITE_MAX_ZOOM = 13;

/** The vector tiles of maps.guru exist up to this zoom. */
export const MAPSGURU_VECTOR_MAX_ZOOM = 15;

export const MAPSGURU_SATELLITE_ATTRIBUTION =
  '© <a href="https://maps.guru">maps.guru</a> © <a href="https://www.maptiler.com/copyright/">MapTiler</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/**
 * Tile URLs of maps.guru, for an example that draws tiles itself: a raster
 * source, a globe with satellite imagery, a deck.gl tile layer. The basemap
 * styles are in `useMapStyle()`.
 *
 * IMPORTANT: Never expose mapsguruApiKey in documentation or code snippets.
 */
export function useMapsguruTiles() {
  const { mapsguruApiKey } = useRuntimeConfig().public;

  return {
    satelliteTiles: `https://tiles.maps.guru/v1/planet-raster/{z}/{x}/{y}.jpg?key=${mapsguruApiKey}`,
    vectorTiles: `https://tiles.maps.guru/v1/planet-vector/{z}/{x}/{y}.pbf?key=${mapsguruApiKey}`,
  };
}

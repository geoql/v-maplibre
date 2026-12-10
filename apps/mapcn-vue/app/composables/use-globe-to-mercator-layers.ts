import type {
  GlobeToMercatorCity,
  GlobeToMercatorDistrict,
} from '~/types/globe-to-mercator';

function getCityPosition(city: GlobeToMercatorCity): [number, number] {
  return city.coordinates;
}

function getCityRadius(city: GlobeToMercatorCity): number {
  return 3 + Math.sqrt(city.population) * 1.6;
}

function getDistrictPosition(d: GlobeToMercatorDistrict): [number, number] {
  return d.position;
}

function getDistrictElevation(d: GlobeToMercatorDistrict): number {
  return d.height;
}

/** Light blue for low columns, the accent blue for the tallest. */
function getDistrictColor(
  d: GlobeToMercatorDistrict,
): [number, number, number, number] {
  const t = Math.min(1, d.height / 900);
  return [150 - 80 * t, 190 - 50 * t, 255, 230];
}

/** Accessors of the two deck.gl layers of the globe-to-mercator example. */
export function useGlobeToMercatorLayers() {
  return {
    getCityPosition,
    getCityRadius,
    getDistrictPosition,
    getDistrictElevation,
    getDistrictColor,
  };
}

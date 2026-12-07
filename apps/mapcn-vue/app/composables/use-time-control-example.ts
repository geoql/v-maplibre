import type { FeatureCollection, Point } from 'geojson';
import type { LayerSpecification } from 'maplibre-gl';
import type { ForecastCity } from '~/types/time-control';

const DAYS = [
  'Mon 14',
  'Tue 15',
  'Wed 16',
  'Thu 17',
  'Fri 18',
  'Sat 19',
  'Sun 20',
];

// Synthetic 7-day forecast: a warm spell moving west to east.
const BASE: Array<[string, [number, number], number]> = [
  ['Lisbon', [-9.14, 38.72], 16],
  ['Madrid', [-3.7, 40.42], 12],
  ['Paris', [2.35, 48.86], 8],
  ['London', [-0.13, 51.51], 9],
  ['Berlin', [13.4, 52.52], 4],
  ['Rome', [12.5, 41.9], 13],
  ['Vienna', [16.37, 48.21], 3],
  ['Warsaw', [21.01, 52.23], 1],
  ['Athens', [23.73, 37.98], 15],
  ['Stockholm', [18.07, 59.33], -1],
];

const CITIES: ForecastCity[] = BASE.map(([name, coordinates, base]) => ({
  name,
  coordinates,
  temps: DAYS.map((_, day) => {
    const front = -10 + day * 6; // longitude of the warm spell on this day
    const warmth = 7 * Math.exp(-(((coordinates[0] - front) / 8) ** 2));
    return Math.round(base + warmth);
  }),
}));

/** State for the time-control example: forecast steps, data and styling. */
export function useTimeControlExample() {
  const day = ref(0);
  const playing = ref(false);

  const data: FeatureCollection<Point> = {
    type: 'FeatureCollection',
    features: CITIES.map((city) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: city.coordinates },
      properties: Object.fromEntries([
        ['name', city.name],
        ...city.temps.map((t, i) => [`t${i}`, t]),
      ]),
    })),
  };

  const layer = computed<LayerSpecification>(() => ({
    id: 'forecast-cities',
    type: 'circle',
    source: 'forecast-source',
    paint: {
      'circle-radius': 14,
      'circle-stroke-width': 1.5,
      'circle-stroke-color': '#ffffff',
      'circle-color': [
        'interpolate',
        ['linear'],
        ['get', `t${day.value}`],
        0,
        '#3b82bd',
        8,
        '#abdda4',
        14,
        '#fee08b',
        20,
        '#d53e4f',
      ],
    },
  }));

  return { days: DAYS, day, playing, data, layer };
}

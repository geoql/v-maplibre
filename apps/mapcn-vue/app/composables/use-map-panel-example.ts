import type { Map as MaplibreMap } from 'maplibre-gl';
import type { MapPanelCity } from '~/types/map-panel';

const TOKYO: MapPanelCity = {
  name: 'Tokyo',
  country: 'Japan',
  coordinates: [139.69, 35.69],
  population: '37.4 M',
};

const CITIES: MapPanelCity[] = [
  TOKYO,
  {
    name: 'Delhi',
    country: 'India',
    coordinates: [77.21, 28.61],
    population: '32.9 M',
  },
  {
    name: 'São Paulo',
    country: 'Brazil',
    coordinates: [-46.63, -23.55],
    population: '22.6 M',
  },
  {
    name: 'Cairo',
    country: 'Egypt',
    coordinates: [31.24, 30.04],
    population: '22.2 M',
  },
  {
    name: 'New York',
    country: 'USA',
    coordinates: [-74.01, 40.71],
    population: '18.9 M',
  },
];

/** State for the MapPanel example: the selected city and the map camera. */
export function useMapPanelExample() {
  const map = shallowRef<MaplibreMap | null>(null);
  const selected = ref<MapPanelCity>(TOKYO);

  function onLoaded(instance: MaplibreMap): void {
    map.value = instance;
  }

  function select(city: MapPanelCity): void {
    selected.value = city;
    map.value?.flyTo({ center: city.coordinates, zoom: 9 });
  }

  return {
    cities: CITIES,
    initialCenter: TOKYO.coordinates,
    selected,
    onLoaded,
    select,
  };
}

import { PROJECTION_HYSTERESIS_ZOOM } from '@geoql/v-maplibre';
import type { Map as MaplibreMap } from 'maplibre-gl';
import type {
  GlobeToMercatorCity,
  GlobeToMercatorDistrict,
  GlobeToMercatorProjection,
} from '~/types/globe-to-mercator';

/** The map is mercator from this zoom on. */
const MERCATOR_ABOVE_ZOOM = 8;

const WORLD_VIEW = {
  center: [20, 25] as [number, number],
  zoom: 1.6,
  pitch: 0,
  bearing: 0,
};

const CITIES: GlobeToMercatorCity[] = [
  { name: 'Tokyo', coordinates: [139.7671, 35.6812], population: 37.1 },
  { name: 'Delhi', coordinates: [77.209, 28.6139], population: 33.8 },
  { name: 'São Paulo', coordinates: [-46.6333, -23.5505], population: 22.8 },
  { name: 'Lagos', coordinates: [3.3792, 6.5244], population: 16.5 },
  { name: 'New York', coordinates: [-74.006, 40.7128], population: 19.6 },
  { name: 'London', coordinates: [-0.1276, 51.5072], population: 9.8 },
];

const KM_PER_DEGREE = 111.32;
const COLUMNS_PER_CITY = 140;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** A repeatable value in [0, 1) for column `i`, so every load draws the same city. */
function noise(i: number): number {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** Columns on a sunflower spiral: tall in the centre, lower towards the edge. */
function districtsOf(city: GlobeToMercatorCity): GlobeToMercatorDistrict[] {
  const [lng, lat] = city.coordinates;
  const kmPerLng = KM_PER_DEGREE * Math.cos((lat * Math.PI) / 180);
  return Array.from({ length: COLUMNS_PER_CITY }, (_, i) => {
    const km = 0.42 * Math.sqrt(i);
    const angle = i * GOLDEN_ANGLE;
    return {
      position: [
        lng + (km * Math.cos(angle)) / kmPerLng,
        lat + (km * Math.sin(angle)) / KM_PER_DEGREE,
      ],
      height: 80 + 900 * Math.exp(-km / 1.8) * (0.45 + 0.55 * noise(i + lat)),
    };
  });
}

const DISTRICTS = CITIES.flatMap(districtsOf);

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import {
    VLayerDeckglColumn,
    VLayerDeckglScatterplot,
  } from '@geoql/v-maplibre/deck.gl';

  const mapOptions = {
    style:
      'https://maps.guru/api/v1/styles/standard/light/style.json?key=YOUR_MAPS_GURU_API_KEY',
    center: [20, 25],
    zoom: 1.6,
  };

  // cities: [{ name, coordinates, population }]
  // districts: [{ position, height }] around each city
</script>

<template>
  <!-- Globe below zoom 8, mercator from zoom 8 on.
       Back to globe below zoom 7.6, so a pinch on the threshold
       does not flip the projection back and forth. -->
  <VMap :options="mapOptions" :mercator-above-zoom="8" class="h-125 w-full">
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
    <!-- On mercator the columns depth-test against each other and the
         buildings; on the globe they get the globe draw parameters. -->
    <VLayerDeckglColumn
      id="districts"
      :data="districts"
      :get-position="(d) => d.position"
      :get-elevation="(d) => d.height"
      :radius="110"
      :extruded="true"
    />
    <VLayerDeckglScatterplot
      id="cities"
      :data="cities"
      :get-position="(d) => d.coordinates"
      radius-units="pixels"
      :get-radius="8"
    />
  </VMap>
</template>`;

export function useGlobeToMercatorExample() {
  const map = shallowRef<MaplibreMap | null>(null);
  const zoom = ref(WORLD_VIEW.zoom);
  const projection = ref<GlobeToMercatorProjection>('globe');
  const currentCity = ref<string | null>(null);

  /** Reads the camera after VMap's own zoom handler switched the projection. */
  function sync(): void {
    if (!map.value) return;
    zoom.value = map.value.getZoom();
    projection.value =
      map.value.getProjection()?.type === 'globe' ? 'globe' : 'mercator';
  }

  function handleMapLoad(instance: MaplibreMap): void {
    map.value = instance;
    instance.on('zoom', sync);
    instance.on('moveend', sync);
    sync();
  }

  function flyToCity(city: GlobeToMercatorCity): void {
    currentCity.value = city.name;
    map.value?.flyTo({
      center: city.coordinates,
      zoom: 13,
      pitch: 58,
      bearing: -24,
      duration: 6000,
      essential: true,
    });
  }

  function resetView(): void {
    currentCity.value = null;
    map.value?.flyTo({ ...WORLD_VIEW, duration: 4000, essential: true });
  }

  return {
    worldView: WORLD_VIEW,
    mercatorAboveZoom: MERCATOR_ABOVE_ZOOM,
    band: PROJECTION_HYSTERESIS_ZOOM,
    cities: CITIES,
    districts: DISTRICTS,
    zoom,
    projection,
    currentCity,
    handleMapLoad,
    flyToCity,
    resetView,
    codeExample: CODE_EXAMPLE,
  };
}

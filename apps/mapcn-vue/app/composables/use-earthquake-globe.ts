import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { PickingInfo } from '@deck.gl/core';
import type { MapOptions } from 'maplibre-gl';
import type { EarthquakeData, EarthquakeGeoJSON } from '~/types/earthquake';

const USGS_FEED_URL =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_week.geojson';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'minor', label: 'Minor (< 3.0)', color: '#00c864' },
  { value: 'moderate', label: 'Moderate (3.0–4.9)', color: '#ffc800' },
  { value: 'strong', label: 'Strong (5.0–5.9)', color: '#ff7800' },
  { value: 'major', label: 'Major (≥ 6.0)', color: '#ff1e1e' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';
                import { VLayerStarfield } from '@geoql/v-maplibre/starfield';

                // Geocentric sun position + local altitude for star fading
                const { sunAzimuth, sunAltitude, localSunAltitude } = useSunPosition();

                const mapOptions = {
                style: {
                  version: 8,
                  projection: { type: 'globe' },
                  sources: {
                    satellite: {
                      type: 'raster',
                      tiles: ['https://tiles.maps.guru/v1/planet-raster/{z}/{x}/{y}.jpg?key=YOUR_MAPS_GURU_API_KEY'],
                      tileSize: 256,
                      maxzoom: 13,
                    },
                  },
                  layers: [{ id: 'satellite', type: 'raster', source: 'satellite' }],
                  sky: { 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] },
                },
                center: [0, 20],
                zoom: 1.5,
                };
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VLayerStarfield
                    galaxy-texture-url="/milkyway.jpg"
                    :star-count="5000"
                    :star-size="2.5"
                    :sun-enabled="true"
                    :sun-azimuth="sunAzimuth"
                    :sun-altitude="sunAltitude"
                    :fade-altitude="localSunAltitude"
                    before="satellite"
                  />
                  <VControlNavigation position="top-right" />
                  <VLayerDeckglScatterplot
                    id="earthquakes"
                    :data="earthquakeData"
                    :get-position="getPosition"
                    :get-radius="getRadius"
                    :get-fill-color="getFillColor"
                    :radius-min-pixels="4"
                    :radius-max-pixels="45"
                    :opacity="0.9"
                    :pickable="true"
                  />
                </VMap>
              </template>`;

export function useEarthquakeGlobe() {
  const mapId = useId();
  const { satelliteTiles } = useMapsguruTiles();
  const { sunAzimuth, sunAltitude, localSunAltitude } = useSunPosition();

  const mapOptions = computed<MapOptions>(() => ({
    container: `earthquake-globe-${mapId}`,
    style: {
      version: 8 as const,
      projection: { type: 'globe' as const },
      sources: {
        satellite: {
          type: 'raster' as const,
          tiles: [satelliteTiles],
          tileSize: 256,
          maxzoom: MAPSGURU_SATELLITE_MAX_ZOOM,
          attribution: MAPSGURU_SATELLITE_ATTRIBUTION,
        },
      },
      layers: [
        { id: 'satellite', type: 'raster' as const, source: 'satellite' },
      ],
      sky: {
        'atmosphere-blend': [
          'interpolate',
          ['linear'],
          ['zoom'],
          0,
          1,
          5,
          1,
          7,
          0,
        ],
      },
    },
    center: [0, 20] as [number, number],
    zoom: 1.5,
  }));

  const earthquakeData = ref<EarthquakeData[]>([]);
  const selectedQuake = ref<EarthquakeData | null>(null);
  const loading = ref(true);
  const error = ref<string | null>(null);

  async function fetchEarthquakes() {
    loading.value = true;
    error.value = null;
    try {
      const response = await $fetch<EarthquakeGeoJSON>(USGS_FEED_URL);
      earthquakeData.value = response.features.map((f) => ({
        coordinates: [f.geometry.coordinates[0], f.geometry.coordinates[1]] as [
          number,
          number,
        ],
        magnitude: f.properties.mag,
        depth: f.geometry.coordinates[2],
        place: f.properties.place,
        time: f.properties.time,
        title: f.properties.title,
      }));
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch data';
    } finally {
      loading.value = false;
    }
  }

  function selectQuake(quake: EarthquakeData) {
    selectedQuake.value = quake;
  }

  function clearSelection() {
    selectedQuake.value = null;
  }

  function getQuakeColor(mag: number): [number, number, number, number] {
    if (mag < 3) return [0, 200, 100, 180];
    if (mag < 5) return [255, 200, 0, 200];
    if (mag < 6) return [255, 120, 0, 220];
    return [255, 30, 30, 255];
  }

  function getPosition(d: unknown) {
    return (d as EarthquakeData).coordinates;
  }

  function getRadius(d: unknown) {
    return Math.pow(2, (d as EarthquakeData).magnitude) * 1000;
  }

  function getFillColor(d: unknown) {
    return getQuakeColor((d as EarthquakeData).magnitude);
  }

  function handleClick(info: PickingInfo) {
    if (info.object) selectQuake(info.object as EarthquakeData);
  }

  function formatTime(timestamp: number) {
    return new Date(timestamp).toLocaleString();
  }

  const magnitudeBarWidth = computed(() =>
    selectedQuake.value
      ? `${Math.min((selectedQuake.value.magnitude / 10) * 100, 100)}%`
      : '0%',
  );

  const depthBarWidth = computed(() =>
    selectedQuake.value
      ? `${Math.min((selectedQuake.value.depth / 700) * 100, 100)}%`
      : '0%',
  );

  const formattedTime = computed(() =>
    selectedQuake.value ? formatTime(selectedQuake.value.time) : '',
  );

  onMounted(() => {
    fetchEarthquakes();
  });

  return {
    mapOptions,
    earthquakeData,
    selectedQuake,
    loading,
    error,
    legendItems: LEGEND_ITEMS,
    magnitudeBarWidth,
    depthBarWidth,
    formattedTime,
    sunAzimuth,
    sunAltitude,
    localSunAltitude,
    getPosition,
    getRadius,
    getFillColor,
    handleClick,
    selectQuake,
    clearSelection,
    getQuakeColor,
    codeExample: CODE_EXAMPLE,
  };
}

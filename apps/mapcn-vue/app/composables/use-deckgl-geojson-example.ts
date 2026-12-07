import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { GeojsonFeature } from '~/types/deckgl-geojson';

// Sample GeoJSON data
const GEOJSON_DATA: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Zone A', height: 500, color: [255, 140, 0] },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-122.45, 37.78],
            [-122.43, 37.8],
            [-122.41, 37.79],
            [-122.42, 37.77],
            [-122.45, 37.78],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Zone B', height: 800, color: [0, 200, 150] },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-122.4, 37.77],
            [-122.38, 37.79],
            [-122.36, 37.78],
            [-122.37, 37.76],
            [-122.4, 37.77],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Zone C', height: 600, color: [138, 43, 226] },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-122.42, 37.81],
            [-122.4, 37.83],
            [-122.38, 37.82],
            [-122.39, 37.8],
            [-122.42, 37.81],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Route', color: [255, 255, 255] },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-122.45, 37.76],
          [-122.42, 37.78],
          [-122.39, 37.77],
          [-122.36, 37.79],
        ],
      },
    },
  ],
};

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'zone-a', label: 'Zone A', color: '#ff8c00' },
  { value: 'zone-b', label: 'Zone B', color: '#00c896' },
  { value: 'zone-c', label: 'Zone C', color: '#8a2be2' },
  { value: 'route', label: 'Route', color: '#ffffff' },
];

const getFillColor = (f: unknown) =>
  (f as GeojsonFeature).properties.color || [200, 200, 200];
const getLineColor = () => [255, 255, 255];
const getElevation = (f: unknown) =>
  (f as GeojsonFeature).properties.height || 0;

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglGeojson } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-122.4, 37.78],
                    zoom: 11,
                    pitch: 45,
                    };

                    const geojsonData = {
                    type: 'FeatureCollection',
                    features: [
                      {
                        type: 'Feature',
                        properties: { name: 'Zone A', height: 500, color: [255, 140, 0] },
                        geometry: { type: 'Polygon', coordinates: [...] },
                      },
                      // ... more features
                    ],
                    };
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglGeojson
                        id="deckgl-geojson-layer"
                        :data="geojsonData"
                        :get-fill-color="(f) => f.properties.color"
                        :get-line-color="[255, 255, 255]"
                        :get-elevation="(f) => f.properties.height || 0"
                        :extruded="true"
                        :stroked="true"
                        :filled="true"
                        :line-width-min-pixels="2"
                        :pickable="true"
                      />
                    </VMap>
                  </template>`;

export function useDeckglGeojsonExample() {
  return {
    geojsonData: GEOJSON_DATA,
    legendItems: LEGEND_ITEMS,
    getFillColor,
    getLineColor,
    getElevation,
    codeExample: CODE_EXAMPLE,
  };
}

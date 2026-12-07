import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { PathData } from '~/types/deckgl-path';

// Generate path data (routes)
const PATH_DATA = [
  {
    path: [
      [-122.45, 37.78],
      [-122.43, 37.79],
      [-122.41, 37.78],
      [-122.39, 37.8],
      [-122.37, 37.79],
    ],
    name: 'Route A',
    color: [255, 140, 0],
  },
  {
    path: [
      [-122.48, 37.75],
      [-122.45, 37.77],
      [-122.42, 37.76],
      [-122.4, 37.78],
      [-122.38, 37.77],
      [-122.35, 37.79],
    ],
    name: 'Route B',
    color: [0, 200, 150],
  },
  {
    path: [
      [-122.44, 37.82],
      [-122.42, 37.81],
      [-122.4, 37.83],
      [-122.38, 37.82],
      [-122.36, 37.84],
    ],
    name: 'Route C',
    color: [138, 43, 226],
  },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'route-a', label: 'Route A', color: '#ff8c00' },
  { value: 'route-b', label: 'Route B', color: '#00c896' },
  { value: 'route-c', label: 'Route C', color: '#8a2be2' },
];

const getPath = (d: unknown) => (d as PathData).path;
const getColor = (d: unknown) => (d as PathData).color;

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerDeckglPath } from '@geoql/v-maplibre/deck.gl';

                const mapOptions = {
                style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                center: [-122.4, 37.8],
                zoom: 11,
                };

                const pathData = [
                {
                  path: [[-122.45, 37.78], [-122.43, 37.79], [-122.41, 37.78], [-122.39, 37.8]],
                  name: 'Route A',
                  color: [255, 140, 0],
                },
                // ... more paths
                ];
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VControlNavigation position="top-right" />
                  <VLayerDeckglPath
                    id="path-layer"
                    :data="pathData"
                    :get-path="(d) => d.path"
                    :get-color="(d) => d.color"
                    :get-width="4"
                    :width-min-pixels="2"
                    :pickable="true"
                    :rounded="true"
                  />
                </VMap>
              </template>`;

export function useDeckglPathExample() {
  return {
    pathData: PATH_DATA,
    legendItems: LEGEND_ITEMS,
    getPath,
    getColor,
    codeExample: CODE_EXAMPLE,
  };
}

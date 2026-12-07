import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { GridPoint } from '~/types/deckgl-grid';

// Generate random point data for aggregation
function generateData(): GridPoint[] {
  const data: GridPoint[] = [];
  const centers: [number, number][] = [
    [-122.42, 37.78],
    [-122.38, 37.79],
    [-122.45, 37.77],
    [-122.4, 37.8],
    [-122.36, 37.76],
  ];

  for (const center of centers) {
    const count = Math.floor(Math.random() * 300) + 100;
    for (let i = 0; i < count; i++) {
      data.push({
        position: [
          center[0] + (Math.random() - 0.5) * 0.04,
          center[1] + (Math.random() - 0.5) * 0.03,
        ],
      });
    }
  }
  return data;
}

const LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 0,
    max: 100,
    minLabel: 'Low',
    maxLabel: 'High',
    colors: ['#ffffcc', '#c7e9b4', '#7fcdbb', '#41b6c4', '#2c7fb8', '#253494'],
  },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglGrid } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                  center: [-122.4, 37.78],
                  zoom: 11,
                  pitch: 45,
                  bearing: -17,
                  };

                  const gridData = [
                  { position: [-122.42, 37.78] },
                  { position: [-122.38, 37.79] },
                  // ... many more points for aggregation
                  ];
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglGrid
                      id="grid-layer"
                      :data="gridData"
                      :get-position="(d) => d.position"
                      :cell-size="200"
                      :elevation-scale="50"
                      :elevation-range="[0, 1000]"
                      :extruded="true"
                      :pickable="true"
                      :color-range="[
                        [255, 255, 204],
                        [199, 233, 180],
                        [127, 205, 187],
                        [65, 182, 196],
                        [44, 127, 184],
                        [37, 52, 148],
                      ]"
                    />
                  </VMap>
                </template>`;

export function useGridExample() {
  const gridData = generateData();

  const getPosition = (d: unknown) => (d as GridPoint).position;

  return {
    gridData,
    legendItems: LEGEND_ITEMS,
    getPosition,
    codeExample: CODE_EXAMPLE,
  };
}

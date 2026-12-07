import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { ScreenGridPoint } from '~/types/deckgl-screengrid';

// Generate random point data
function generateData(): ScreenGridPoint[] {
  const data: ScreenGridPoint[] = [];
  const centers: [number, number][] = [
    [-122.42, 37.78],
    [-122.38, 37.79],
    [-122.45, 37.77],
    [-122.4, 37.8],
    [-122.36, 37.76],
  ];

  for (const center of centers) {
    const count = Math.floor(Math.random() * 500) + 200;
    for (let i = 0; i < count; i++) {
      data.push({
        position: [
          center[0] + (Math.random() - 0.5) * 0.05,
          center[1] + (Math.random() - 0.5) * 0.04,
        ],
        weight: Math.random() * 10,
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
    colors: ['#ffffb2', '#fed976', '#feb24c', '#fd8d3c', '#f03b20', '#bd0026'],
  },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerDeckglScreenGrid } from '@geoql/v-maplibre/deck.gl';

                const mapOptions = {
                style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                center: [-122.4, 37.78],
                zoom: 11,
                };

                const screenGridData = [
                { position: [-122.42, 37.78], weight: 5 },
                { position: [-122.38, 37.79], weight: 10 },
                // ... many more points
                ];
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VControlNavigation position="top-right" />
                  <VLayerDeckglScreenGrid
                    id="screengrid-layer"
                    :data="screenGridData"
                    :get-position="(d) => d.position"
                    :get-weight="(d) => d.weight"
                    :cell-size-pixels="20"
                    :color-range="[
                      [255, 255, 178, 25],
                      [254, 217, 118, 85],
                      [254, 178, 76, 127],
                      [253, 141, 60, 170],
                      [240, 59, 32, 212],
                      [189, 0, 38, 255],
                    ]"
                    :pickable="true"
                  />
                </VMap>
              </template>`;

export function useScreenGridExample() {
  const screenGridData = generateData();

  const getPosition = (d: unknown) => (d as ScreenGridPoint).position;
  const getWeight = (d: unknown) => (d as ScreenGridPoint).weight;

  return {
    screenGridData,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getWeight,
    codeExample: CODE_EXAMPLE,
  };
}

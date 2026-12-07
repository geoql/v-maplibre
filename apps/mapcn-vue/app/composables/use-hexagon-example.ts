import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { HexagonPoint } from '~/types/deckgl-hexagon';

// Generate random point data for aggregation
function generateData(): HexagonPoint[] {
  const data: HexagonPoint[] = [];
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
    colors: ['#ffffb2', '#fed976', '#feb24c', '#fd8d3c', '#f03b20', '#bd0026'],
  },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglHexagon } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                    center: [-122.4, 37.78],
                    zoom: 11,
                    pitch: 45,
                    bearing: -17,
                    };

                    const hexagonData = [
                    { position: [-122.42, 37.78] },
                    { position: [-122.38, 37.79] },
                    // ... many more points for aggregation
                    ];
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglHexagon
                        id="hexagon-layer"
                        :data="hexagonData"
                        :get-position="(d) => d.position"
                        :radius="200"
                        :elevation-scale="50"
                        :elevation-range="[0, 1000]"
                        :extruded="true"
                        :pickable="true"
                        :color-range="[
                          [255, 255, 178],
                          [254, 217, 118],
                          [254, 178, 76],
                          [253, 141, 60],
                          [240, 59, 32],
                          [189, 0, 38],
                        ]"
                      />
                    </VMap>
                  </template>`;

export function useHexagonExample() {
  const hexagonData = generateData();

  const getPosition = (d: unknown) => (d as HexagonPoint).position;

  return {
    hexagonData,
    legendItems: LEGEND_ITEMS,
    getPosition,
    codeExample: CODE_EXAMPLE,
  };
}

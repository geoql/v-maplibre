import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { HeatmapPoint } from '~/types/deckgl-heatmap';

// Generate sample heatmap data
function generateData(): HeatmapPoint[] {
  const data: HeatmapPoint[] = [];
  // Create clusters of points
  const centers: [number, number][] = [
    [-122.42, 37.78],
    [-122.38, 37.79],
    [-122.45, 37.77],
    [-122.4, 37.8],
  ];

  for (const center of centers) {
    for (let i = 0; i < 200; i++) {
      data.push({
        coordinates: [
          center[0] + (Math.random() - 0.5) * 0.03,
          center[1] + (Math.random() - 0.5) * 0.02,
        ],
        weight: Math.random() * 10 + 1,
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
                    import { VLayerDeckglHeatmap } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                    center: [-122.4, 37.8],
                    zoom: 11,
                    };

                    const heatmapData = [
                    { coordinates: [-122.4, 37.8], weight: 5 },
                    { coordinates: [-122.38, 37.79], weight: 10 },
                    // ... more points
                    ];
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglHeatmap
                        id="heatmap"
                        :data="heatmapData"
                        :get-position="(d) => d.coordinates"
                        :get-weight="(d) => d.weight"
                        :radius-pixels="30"
                        :intensity="1"
                        :threshold="0.03"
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

export function useHeatmapExample() {
  const heatmapData = generateData();

  const getPosition = (d: unknown) => (d as HeatmapPoint).coordinates;
  const getWeight = (d: unknown) => (d as HeatmapPoint).weight;

  return {
    heatmapData,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getWeight,
    codeExample: CODE_EXAMPLE,
  };
}

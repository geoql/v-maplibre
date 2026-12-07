import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { LineData } from '~/types/deckgl-line';

// Generate line segments data
const LINE_DATA = [
  {
    sourcePosition: [-122.45, 37.78],
    targetPosition: [-122.35, 37.82],
    color: [255, 140, 0],
  },
  {
    sourcePosition: [-122.42, 37.75],
    targetPosition: [-122.38, 37.85],
    color: [0, 200, 150],
  },
  {
    sourcePosition: [-122.48, 37.8],
    targetPosition: [-122.32, 37.76],
    color: [138, 43, 226],
  },
  {
    sourcePosition: [-122.44, 37.82],
    targetPosition: [-122.36, 37.74],
    color: [255, 99, 71],
  },
  {
    sourcePosition: [-122.4, 37.78],
    targetPosition: [-122.4, 37.84],
    color: [30, 144, 255],
  },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'line-1', label: 'Segment 1', color: '#ff8c00' },
  { value: 'line-2', label: 'Segment 2', color: '#00c896' },
  { value: 'line-3', label: 'Segment 3', color: '#8a2be2' },
  { value: 'line-4', label: 'Segment 4', color: '#ff6347' },
  { value: 'line-5', label: 'Segment 5', color: '#1e90ff' },
];

const getSourcePosition = (d: unknown) => (d as LineData).sourcePosition;
const getTargetPosition = (d: unknown) => (d as LineData).targetPosition;
const getColor = (d: unknown) => (d as LineData).color;

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglLine } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-122.4, 37.8],
                  zoom: 11,
                  };

                  const lineData = [
                  { sourcePosition: [-122.45, 37.78], targetPosition: [-122.35, 37.82], color: [255, 140, 0] },
                  { sourcePosition: [-122.42, 37.75], targetPosition: [-122.38, 37.85], color: [0, 200, 150] },
                  ];
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglLine
                      id="line-layer"
                      :data="lineData"
                      :get-source-position="(d) => d.sourcePosition"
                      :get-target-position="(d) => d.targetPosition"
                      :get-color="(d) => d.color"
                      :get-width="3"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;

export function useDeckglLineExample() {
  return {
    lineData: LINE_DATA,
    legendItems: LEGEND_ITEMS,
    getSourcePosition,
    getTargetPosition,
    getColor,
    codeExample: CODE_EXAMPLE,
  };
}

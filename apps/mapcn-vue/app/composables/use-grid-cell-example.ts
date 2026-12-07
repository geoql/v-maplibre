import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { GridCellData } from '~/types/deckgl-grid-cell';

// Generate a grid of cells with random values
function generateGridData(): GridCellData[] {
  const cells: GridCellData[] = [];
  const startLng = -122.5;
  const startLat = 37.7;
  const cellSize = 0.02; // ~2km

  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 10; j++) {
      cells.push({
        centroid: [startLng + i * cellSize, startLat + j * cellSize],
        value: Math.random() * 5000 + 500,
      });
    }
  }
  return cells;
}

const LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 500,
    max: 5500,
    minLabel: 'Low',
    maxLabel: 'High',
    colors: ['#0064ff', '#5f32bf', '#7f3280', '#bf193f', '#ff0000'],
  },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglGridCell } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-122.4, 37.78],
                  zoom: 11,
                  pitch: 45,
                  };

                  interface GridCellData {
                  centroid: [number, number];
                  value: number;
                  }

                  // Pre-aggregated grid data
                  const gridData: GridCellData[] = [
                  { centroid: [-122.5, 37.7], value: 1000 },
                  { centroid: [-122.48, 37.72], value: 2500 },
                  // ... more cells
                  ];

                  const getPosition = (d: unknown) => (d as GridCellData).centroid;
                  const getElevation = (d: unknown) => (d as GridCellData).value;
                  const getFillColor = (d: unknown) => {
                  const value = (d as GridCellData).value;
                  const t = value / 5500;
                  return [255 * t, 100 * (1 - t), 255 * (1 - t), 200];
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglGridCell
                      id="grid-cell-layer"
                      :data="gridData"
                      :get-position="getPosition"
                      :get-fill-color="getFillColor"
                      :get-elevation="getElevation"
                      :cell-size="2000"
                      :extruded="true"
                      :coverage="0.9"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;

export function useGridCellExample() {
  const gridData = generateGridData();

  const getPosition = (d: unknown) => (d as GridCellData).centroid;
  const getElevation = (d: unknown) => (d as GridCellData).value;
  const getFillColor = (d: unknown) => {
    const value = (d as GridCellData).value;
    const t = value / 5500;
    // Color gradient from blue to red
    return [
      Math.floor(255 * t),
      Math.floor(100 * (1 - t)),
      Math.floor(255 * (1 - t)),
      200,
    ] as [number, number, number, number];
  };

  return {
    gridData,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getElevation,
    getFillColor,
    codeExample: CODE_EXAMPLE,
  };
}

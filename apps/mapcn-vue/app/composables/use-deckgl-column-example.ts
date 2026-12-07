import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { ColumnData } from '~/types/deckgl-column';

// Generate column data (buildings/metrics)
const COLUMN_DATA: ColumnData[] = Array.from({ length: 50 }, () => ({
  position: [
    -122.4 + (Math.random() - 0.5) * 0.1,
    37.78 + (Math.random() - 0.5) * 0.08,
  ],
  elevation: Math.random() * 1000 + 200,
  color: Math.random() > 0.5 ? [255, 140, 0, 200] : [0, 200, 150, 200],
}));

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'category-a', label: 'Category A', color: '#ff8c00' },
  { value: 'category-b', label: 'Category B', color: '#00c896' },
];

const getPosition = (d: unknown) => (d as ColumnData).position;
const getElevation = (d: unknown) => (d as ColumnData).elevation;
const getFillColor = (d: unknown) => (d as ColumnData).color;

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerDeckglColumn } from '@geoql/v-maplibre/deck.gl';

                const mapOptions = {
                style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                center: [-122.4, 37.78],
                zoom: 12,
                pitch: 45,
                bearing: -17,
                };

                const columnData = [
                { position: [-122.4, 37.78], elevation: 500, color: [255, 140, 0, 200] },
                { position: [-122.38, 37.79], elevation: 800, color: [0, 200, 150, 200] },
                // ... more columns
                ];
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VControlNavigation position="top-right" />
                  <VLayerDeckglColumn
                    id="column-layer"
                    :data="columnData"
                    :get-position="(d) => d.position"
                    :get-elevation="(d) => d.elevation"
                    :get-fill-color="(d) => d.color"
                    :disk-resolution="12"
                    :radius="50"
                    :extruded="true"
                    :pickable="true"
                  />
                </VMap>
              </template>`;

export function useDeckglColumnExample() {
  return {
    columnData: COLUMN_DATA,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getElevation,
    getFillColor,
    codeExample: CODE_EXAMPLE,
  };
}

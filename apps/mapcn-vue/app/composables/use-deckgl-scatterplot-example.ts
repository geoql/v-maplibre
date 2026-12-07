import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { ScatterPoint } from '~/types/deckgl-scatterplot';

// Generate sample data
const generateData = () => {
  const data = [];
  for (let i = 0; i < 1000; i++) {
    data.push({
      coordinates: [
        -122.4 + (Math.random() - 0.5) * 0.2,
        37.8 + (Math.random() - 0.5) * 0.15,
      ],
      size: Math.random() * 100 + 20,
      color: Math.random() > 0.5 ? [255, 140, 0] : [0, 200, 150],
    });
  }
  return data;
};

const SCATTER_DATA = generateData();

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'category-a', label: 'Category A', color: '#ff8c00' },
  { value: 'category-b', label: 'Category B', color: '#00c896' },
];

const getPosition = (d: unknown) => (d as ScatterPoint).coordinates;
const getRadius = (d: unknown) => (d as ScatterPoint).size;
const getFillColor = (d: unknown) => (d as ScatterPoint).color;

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-122.4, 37.8],
                    zoom: 11,
                    };

                    const data = [
                    { coordinates: [-122.4, 37.8], size: 100, color: [255, 140, 0] },
                    { coordinates: [-122.5, 37.7], size: 200, color: [0, 200, 150] },
                    // ... more points
                    ];
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglScatterplot
                        id="scatterplot"
                        :data="data"
                        :get-position="(d) => d.coordinates"
                        :get-radius="(d) => d.size"
                        :get-fill-color="(d) => d.color"
                        :radius-min-pixels="3"
                        :radius-max-pixels="30"
                        :opacity="0.8"
                        :pickable="true"
                      />
                    </VMap>
                  </template>`;

export function useDeckglScatterplotExample() {
  return {
    scatterData: SCATTER_DATA,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getRadius,
    getFillColor,
    codeExample: CODE_EXAMPLE,
  };
}

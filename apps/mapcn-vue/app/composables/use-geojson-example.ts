import type { CategoryLegendItem } from '@geoql/v-maplibre';

const GEOJSON_DATA: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Central Park' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-73.9819, 40.7681],
            [-73.958, 40.8006],
            [-73.9498, 40.7969],
            [-73.9737, 40.7644],
            [-73.9819, 40.7681],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Manhattan' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-74.0179, 40.7029],
          [-73.9712, 40.7831],
          [-73.9339, 40.8506],
        ],
      },
    },
  ],
};

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'fill', label: 'Polygon Fill', color: '#10b981' },
  { value: 'line', label: 'Line Feature', color: '#10b981' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VLayerMaplibreGeojson, VControlNavigation } from '@geoql/v-maplibre';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-74.006, 40.7128],
                    zoom: 11,
                    };

                    const geojsonData = { type: 'FeatureCollection', features: [...] };

                    const source = { type: 'geojson', data: geojsonData };
                    const fillLayer = {
                    id: 'geojson-fill',
                    type: 'fill',
                    source: 'geojson-source',
                    paint: { 'fill-color': '#10b981', 'fill-opacity': 0.5 },
                    };
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerMaplibreGeojson
                        source-id="geojson-source"
                        layer-id="geojson-fill"
                        :source="source"
                        :layer="fillLayer"
                      />
                    </VMap>
                  </template>`;

export function useGeojsonExample() {
  return {
    geojsonData: GEOJSON_DATA,
    legendItems: LEGEND_ITEMS,
    codeExample: CODE_EXAMPLE,
  };
}

import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { PolygonData } from '~/types/deckgl-polygon';

// Generate polygon data (neighborhoods/zones)
const POLYGON_DATA: PolygonData[] = [
  {
    polygon: [
      [-122.45, 37.78],
      [-122.43, 37.8],
      [-122.41, 37.79],
      [-122.42, 37.77],
      [-122.45, 37.78],
    ],
    name: 'Zone A',
    fillColor: [255, 140, 0, 150],
    lineColor: [255, 140, 0],
  },
  {
    polygon: [
      [-122.4, 37.77],
      [-122.38, 37.79],
      [-122.36, 37.78],
      [-122.37, 37.76],
      [-122.4, 37.77],
    ],
    name: 'Zone B',
    fillColor: [0, 200, 150, 150],
    lineColor: [0, 200, 150],
  },
  {
    polygon: [
      [-122.42, 37.81],
      [-122.4, 37.83],
      [-122.38, 37.82],
      [-122.39, 37.8],
      [-122.42, 37.81],
    ],
    name: 'Zone C',
    fillColor: [138, 43, 226, 150],
    lineColor: [138, 43, 226],
  },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'zone-a', label: 'Zone A', color: '#ff8c00' },
  { value: 'zone-b', label: 'Zone B', color: '#00c896' },
  { value: 'zone-c', label: 'Zone C', color: '#8a2be2' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglPolygon } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-122.4, 37.78],
                    zoom: 12,
                    };

                    const polygonData = [
                    {
                      polygon: [[-122.45, 37.78], [-122.43, 37.8], [-122.41, 37.79], [-122.42, 37.77], [-122.45, 37.78]],
                      name: 'Zone A',
                      fillColor: [255, 140, 0, 150],
                      lineColor: [255, 140, 0],
                    },
                    // ... more polygons
                    ];
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglPolygon
                        id="polygon-layer"
                        :data="polygonData"
                        :get-polygon="(d) => d.polygon"
                        :get-fill-color="(d) => d.fillColor"
                        :get-line-color="(d) => d.lineColor"
                        :get-line-width="2"
                        :stroked="true"
                        :filled="true"
                        :pickable="true"
                      />
                    </VMap>
                  </template>`;

export function useDeckglPolygonExample() {
  const getPolygon = (d: unknown) => (d as PolygonData).polygon;
  const getFillColor = (d: unknown) => (d as PolygonData).fillColor;
  const getLineColor = (d: unknown) => (d as PolygonData).lineColor;

  return {
    polygonData: POLYGON_DATA,
    legendItems: LEGEND_ITEMS,
    getPolygon,
    getFillColor,
    getLineColor,
    codeExample: CODE_EXAMPLE,
  };
}

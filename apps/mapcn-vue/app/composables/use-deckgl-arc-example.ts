import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { ArcData } from '~/types/deckgl-arc';

const ARC_DATA = [
  {
    source: [-122.4, 37.8],
    target: [139.7, 35.7],
    name: 'San Francisco to Tokyo',
  },
  {
    source: [-122.4, 37.8],
    target: [-0.1, 51.5],
    name: 'San Francisco to London',
  },
  {
    source: [-122.4, 37.8],
    target: [2.3, 48.9],
    name: 'San Francisco to Paris',
  },
  {
    source: [-74.0, 40.7],
    target: [116.4, 39.9],
    name: 'New York to Beijing',
  },
  { source: [-74.0, 40.7], target: [77.2, 28.6], name: 'New York to Delhi' },
  { source: [151.2, -33.9], target: [-43.2, -22.9], name: 'Sydney to Rio' },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'origin', label: 'Origin', color: '#00b4d8' },
  { value: 'destination', label: 'Destination', color: '#72efdd' },
];

const getSourcePosition = (d: unknown) => (d as ArcData).source;
const getTargetPosition = (d: unknown) => (d as ArcData).target;
const getSourceColor = (): [number, number, number, number] => [
  0, 180, 216, 200,
];
const getTargetColor = (): [number, number, number, number] => [
  114, 239, 221, 200,
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglArc } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [0, 30],
                    zoom: 1.5,
                    };

                    const arcData = [
                    { source: [-122.4, 37.8], target: [139.7, 35.7], name: 'SF to Tokyo' },
                    { source: [-122.4, 37.8], target: [-0.1, 51.5], name: 'SF to London' },
                    // ... more arcs
                    ];
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglArc
                        id="arcs"
                        :data="arcData"
                        :get-source-position="(d) => d.source"
                        :get-target-position="(d) => d.target"
                        :get-source-color="[0, 180, 216, 200]"
                        :get-target-color="[114, 239, 221, 200]"
                        :get-width="2"
                        :great-circle="true"
                      />
                    </VMap>
                  </template>`;

export function useDeckglArcExample() {
  return {
    arcData: ARC_DATA,
    legendItems: LEGEND_ITEMS,
    getSourcePosition,
    getTargetPosition,
    getSourceColor,
    getTargetColor,
    codeExample: CODE_EXAMPLE,
  };
}

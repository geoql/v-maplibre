import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { H3Data } from '~/types/deckgl-h3';

// Pre-generated H3 hexagon data for San Francisco area
// H3 cells at resolution 8
const H3_DATA: H3Data[] = [
  { hex: '8828308281fffff', value: 850, color: [255, 99, 71, 200] },
  { hex: '8828308283fffff', value: 620, color: [255, 165, 0, 180] },
  { hex: '8828308285fffff', value: 340, color: [50, 205, 50, 160] },
  { hex: '8828308287fffff', value: 780, color: [255, 99, 71, 200] },
  { hex: '8828308289fffff', value: 450, color: [255, 165, 0, 180] },
  { hex: '882830828bfffff', value: 290, color: [50, 205, 50, 160] },
  { hex: '882830828dfffff', value: 920, color: [255, 99, 71, 200] },
  { hex: '882830828ffffff', value: 560, color: [255, 165, 0, 180] },
  { hex: '8828308291fffff', value: 380, color: [50, 205, 50, 160] },
  { hex: '8828308293fffff', value: 710, color: [255, 99, 71, 200] },
  { hex: '8828308295fffff', value: 490, color: [255, 165, 0, 180] },
  { hex: '8828308297fffff', value: 250, color: [50, 205, 50, 160] },
  { hex: '8828308299fffff', value: 830, color: [255, 99, 71, 200] },
  { hex: '882830829bfffff', value: 670, color: [255, 165, 0, 180] },
  { hex: '882830829dfffff', value: 410, color: [255, 165, 0, 180] },
  { hex: '882830829ffffff', value: 580, color: [255, 165, 0, 180] },
  { hex: '88283082a1fffff', value: 320, color: [50, 205, 50, 160] },
  { hex: '88283082a3fffff', value: 750, color: [255, 99, 71, 200] },
  { hex: '88283082a5fffff', value: 890, color: [255, 99, 71, 200] },
  { hex: '88283082a7fffff', value: 530, color: [255, 165, 0, 180] },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'high', label: 'High (700+)', color: '#ff6347' },
  { value: 'medium', label: 'Medium (400–699)', color: '#ffa500' },
  { value: 'low', label: 'Low (<400)', color: '#32cd32' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglH3Hexagon } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-122.4, 37.78],
                    zoom: 11,
                    pitch: 45,
                    };

                    // H3 hexagon data (resolution 8)
                    const h3Data = [
                    { hex: '882830829bfffff', value: 500, color: [255, 165, 0, 180] },
                    { hex: '8828308299fffff', value: 800, color: [255, 99, 71, 200] },
                    // ... more H3 cells
                    ];
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglH3Hexagon
                        id="h3-layer"
                        :data="h3Data"
                        :get-hexagon="(d) => d.hex"
                        :get-fill-color="(d) => d.color"
                        :get-elevation="(d) => d.value"
                        :elevation-scale="20"
                        :extruded="true"
                        :pickable="true"
                      />
                    </VMap>
                  </template>`;

export function useDeckglH3Example() {
  function getHexagon(d: unknown): string {
    return (d as H3Data).hex;
  }

  function getFillColor(d: unknown): [number, number, number, number] {
    return (d as H3Data).color;
  }

  function getElevation(d: unknown): number {
    return (d as H3Data).value;
  }

  return {
    h3Data: H3_DATA,
    legendItems: LEGEND_ITEMS,
    getHexagon,
    getFillColor,
    getElevation,
    codeExample: CODE_EXAMPLE,
  };
}

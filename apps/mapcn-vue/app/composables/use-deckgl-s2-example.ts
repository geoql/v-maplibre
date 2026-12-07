import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { S2Data } from '~/types/deckgl-s2';

// Sample S2 tokens for San Francisco area
// These are S2 cell tokens at level 13 (~1km cells)
const S2_DATA: S2Data[] = [
  { token: '80858c4', value: 2800, density: 'high' },
  { token: '80858cc', value: 2100, density: 'high' },
  { token: '80858d4', value: 1500, density: 'medium' },
  { token: '80858dc', value: 900, density: 'low' },
  { token: '80858e4', value: 1800, density: 'medium' },
  { token: '80858ec', value: 1200, density: 'medium' },
  { token: '80858f4', value: 600, density: 'low' },
  { token: '80858fc', value: 2400, density: 'high' },
  { token: '8085904', value: 1100, density: 'medium' },
  { token: '808590c', value: 700, density: 'low' },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'high', label: 'High Density', color: '#ff5078' },
  { value: 'medium', label: 'Medium Density', color: '#ffb450' },
  { value: 'low', label: 'Low Density', color: '#50b4ff' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglS2 } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-122.4, 37.78],
                  zoom: 10,
                  pitch: 45,
                  };

                  interface S2Data {
                  token: string;
                  value: number;
                  density: 'high' | 'medium' | 'low';
                  }

                  // S2 cell tokens (Google's spherical geometry library)
                  // Level 13 ≈ 1km², Level 15 ≈ 150m², Level 17 ≈ 20m²
                  const s2Data: S2Data[] = [
                  { token: '80858c4', value: 2800, density: 'high' },
                  { token: '80858cc', value: 2100, density: 'high' },
                  { token: '80858d4', value: 1500, density: 'medium' },
                  ];

                  const getS2Token = (d: unknown) => (d as S2Data).token;
                  const getElevation = (d: unknown) => (d as S2Data).value;
                  const getFillColor = (d: unknown) => {
                  const colors = { high: [255, 80, 120], medium: [255, 180, 80], low: [80, 180, 255] };
                  return [...colors[(d as S2Data).density], 200];
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglS2
                      id="s2-layer"
                      :data="s2Data"
                      :get-s2-token="getS2Token"
                      :get-fill-color="getFillColor"
                      :get-elevation="getElevation"
                      :extruded="true"
                      :pickable="true"
                      :auto-highlight="true"
                    />
                  </VMap>
                </template>`;

export function useDeckglS2Example() {
  const getS2Token = (d: unknown) => (d as S2Data).token;
  const getElevation = (d: unknown) => (d as S2Data).value;
  const getFillColor = (d: unknown) => {
    const density = (d as S2Data).density;
    switch (density) {
      case 'high':
        return [255, 80, 120, 200] as [number, number, number, number];
      case 'medium':
        return [255, 180, 80, 200] as [number, number, number, number];
      case 'low':
        return [80, 180, 255, 200] as [number, number, number, number];
      default:
        return [150, 150, 150, 200] as [number, number, number, number];
    }
  };

  return {
    s2Data: S2_DATA,
    legendItems: LEGEND_ITEMS,
    getS2Token,
    getElevation,
    getFillColor,
    codeExample: CODE_EXAMPLE,
  };
}

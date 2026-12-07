import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { GeohashData } from '~/types/deckgl-geohash';

// Sample geohash data for San Francisco area
// Precision 5 geohashes (~5km x 5km cells)
const GEOHASH_DATA: GeohashData[] = [
  { geohash: '9q8yu', value: 1500, name: 'Downtown' },
  { geohash: '9q8yv', value: 2200, name: 'Financial District' },
  { geohash: '9q8yt', value: 800, name: 'Mission' },
  { geohash: '9q8ys', value: 1200, name: 'Castro' },
  { geohash: '9q8yk', value: 600, name: 'Sunset' },
  { geohash: '9q8yh', value: 900, name: 'Richmond' },
  { geohash: '9q8yj', value: 1800, name: 'SOMA' },
  { geohash: '9q8yn', value: 1100, name: 'Marina' },
  { geohash: '9q8yq', value: 700, name: 'Presidio' },
  { geohash: '9q8ym', value: 1400, name: 'North Beach' },
];

const LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 500,
    max: 2500,
    minLabel: 'Low',
    maxLabel: 'High',
    colors: ['#64c8ff', '#b464ff', '#ff00c8'],
  },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglGeohash } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-122.4, 37.78],
                    zoom: 10,
                    pitch: 45,
                    };

                    interface GeohashData {
                    geohash: string;
                    value: number;
                    }

                    // Geohash precision determines cell size:
                    // 5 = ~5km, 6 = ~1.2km, 7 = ~150m, 8 = ~40m
                    const geohashData: GeohashData[] = [
                    { geohash: '9q8yu', value: 1500 },
                    { geohash: '9q8yv', value: 2200 },
                    { geohash: '9q8yt', value: 800 },
                    // ... more geohashes
                    ];

                    const getGeohash = (d: unknown) => (d as GeohashData).geohash;
                    const getElevation = (d: unknown) => (d as GeohashData).value;
                    const getFillColor = (d: unknown) => {
                    const value = (d as GeohashData).value;
                    const t = value / 2500;
                    return [100 + 155 * t, 200 * (1 - t), 255, 180];
                    };
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglGeohash
                        id="geohash-layer"
                        :data="geohashData"
                        :get-geohash="getGeohash"
                        :get-fill-color="getFillColor"
                        :get-elevation="getElevation"
                        :extruded="true"
                        :pickable="true"
                        :auto-highlight="true"
                        :elevation-scale="1"
                      />
                    </VMap>
                  </template>`;

export function useGeohashExample() {
  const getGeohash = (d: unknown) => (d as GeohashData).geohash;
  const getElevation = (d: unknown) => (d as GeohashData).value;
  const getFillColor = (d: unknown) => {
    const value = (d as GeohashData).value;
    const t = (value - 500) / 2000;
    // Gradient from cyan to magenta
    return [
      Math.floor(100 + 155 * t),
      Math.floor(200 * (1 - t)),
      Math.floor(200 + 55 * (1 - t)),
      180,
    ] as [number, number, number, number];
  };

  return {
    geohashData: GEOHASH_DATA,
    legendItems: LEGEND_ITEMS,
    getGeohash,
    getElevation,
    getFillColor,
    codeExample: CODE_EXAMPLE,
  };
}

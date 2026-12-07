import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { GreatCircleData } from '~/types/great-circle';

// Flight routes from San Francisco
const FLIGHT_DATA: GreatCircleData[] = [
  {
    from: [-122.4, 37.8],
    to: [139.7, 35.7],
    name: 'San Francisco → Tokyo',
    color: [255, 140, 0],
  },
  {
    from: [-122.4, 37.8],
    to: [-0.12, 51.5],
    name: 'San Francisco → London',
    color: [0, 200, 150],
  },
  {
    from: [-122.4, 37.8],
    to: [2.35, 48.85],
    name: 'San Francisco → Paris',
    color: [138, 43, 226],
  },
  {
    from: [-122.4, 37.8],
    to: [116.4, 39.9],
    name: 'San Francisco → Beijing',
    color: [255, 99, 71],
  },
  {
    from: [-122.4, 37.8],
    to: [151.2, -33.9],
    name: 'San Francisco → Sydney',
    color: [30, 144, 255],
  },
  {
    from: [-122.4, 37.8],
    to: [-43.2, -22.9],
    name: 'San Francisco → Rio',
    color: [255, 215, 0],
  },
  {
    from: [-122.4, 37.8],
    to: [77.2, 28.6],
    name: 'San Francisco → Delhi',
    color: [50, 205, 50],
  },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'tokyo', label: 'Tokyo', color: '#ff8c00' },
  { value: 'london', label: 'London', color: '#00c896' },
  { value: 'paris', label: 'Paris', color: '#8a2be2' },
  { value: 'beijing', label: 'Beijing', color: '#ff6347' },
  { value: 'sydney', label: 'Sydney', color: '#1e90ff' },
  { value: 'rio', label: 'Rio', color: '#ffd700' },
  { value: 'delhi', label: 'Delhi', color: '#32cd32' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglGreatCircle } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [0, 30],
                    zoom: 1.5,
                    };

                    const flightData = [
                    { from: [-122.4, 37.8], to: [139.7, 35.7], name: 'SF → Tokyo', color: [255, 140, 0] },
                    { from: [-122.4, 37.8], to: [-0.12, 51.5], name: 'SF → London', color: [0, 200, 150] },
                    // ... more routes
                    ];
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglGreatCircle
                        id="great-circle-layer"
                        :data="flightData"
                        :get-source-position="(d) => d.from"
                        :get-target-position="(d) => d.to"
                        :get-source-color="(d) => d.color"
                        :get-target-color="(d) => [...d.color, 100]"
                        :get-stroke-width="3"
                        :pickable="true"
                      />
                    </VMap>
                  </template>`;

export function useGreatCircleExample() {
  const getSourcePosition = (d: unknown) => (d as GreatCircleData).from;
  const getTargetPosition = (d: unknown) => (d as GreatCircleData).to;
  const getSourceColor = (d: unknown) => (d as GreatCircleData).color;
  const getTargetColor = (d: unknown) => [
    ...(d as GreatCircleData).color.slice(0, 3),
    100,
  ];

  return {
    flightData: FLIGHT_DATA,
    legendItems: LEGEND_ITEMS,
    getSourcePosition,
    getTargetPosition,
    getSourceColor,
    getTargetColor,
    codeExample: CODE_EXAMPLE,
  };
}

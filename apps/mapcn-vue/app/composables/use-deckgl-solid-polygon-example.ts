import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { SolidPolygonBuilding } from '~/types/deckgl-solid-polygon';

// Sample building footprints in San Francisco
const BUILDINGS: SolidPolygonBuilding[] = [
  {
    name: 'Building A',
    polygon: [
      [-122.405, 37.785],
      [-122.403, 37.785],
      [-122.403, 37.783],
      [-122.405, 37.783],
    ],
    height: 150,
    color: [64, 192, 255, 200],
  },
  {
    name: 'Building B',
    polygon: [
      [-122.41, 37.78],
      [-122.408, 37.78],
      [-122.408, 37.778],
      [-122.41, 37.778],
    ],
    height: 200,
    color: [255, 140, 64, 200],
  },
  {
    name: 'Building C',
    polygon: [
      [-122.395, 37.782],
      [-122.393, 37.782],
      [-122.392, 37.78],
      [-122.394, 37.779],
      [-122.396, 37.78],
    ],
    height: 100,
    color: [128, 255, 128, 200],
  },
  {
    name: 'Building D',
    polygon: [
      [-122.4, 37.775],
      [-122.398, 37.775],
      [-122.398, 37.773],
      [-122.4, 37.773],
    ],
    height: 250,
    color: [255, 64, 128, 200],
  },
  {
    name: 'Building E',
    polygon: [
      [-122.415, 37.785],
      [-122.412, 37.785],
      [-122.412, 37.782],
      [-122.415, 37.782],
    ],
    height: 180,
    color: [192, 128, 255, 200],
  },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'building-a', label: 'Building A', color: '#40c0ff' },
  { value: 'building-b', label: 'Building B', color: '#ff8c40' },
  { value: 'building-c', label: 'Building C', color: '#80ff80' },
  { value: 'building-d', label: 'Building D', color: '#ff4080' },
  { value: 'building-e', label: 'Building E', color: '#c080ff' },
];

const getPolygon = (d: unknown) => (d as SolidPolygonBuilding).polygon;
const getFillColor = (d: unknown) => (d as SolidPolygonBuilding).color;
const getElevation = (d: unknown) => (d as SolidPolygonBuilding).height;

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglSolidPolygon } from '@geoql/v-maplibre/deck.gl';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-122.4, 37.78],
                    zoom: 13,
                    pitch: 45,
                    };

                    interface BuildingData {
                    polygon: [number, number][];
                    height: number;
                    color: [number, number, number, number];
                    }

                    const buildings: BuildingData[] = [
                    {
                      polygon: [[-122.405, 37.785], [-122.403, 37.785], [-122.403, 37.783], [-122.405, 37.783]],
                      height: 150,
                      color: [64, 192, 255, 200],
                    },
                    // ... more buildings
                    ];

                    const legendItems: CategoryLegendItem[] = [
                      { value: 'building-a', label: 'Building A', color: '#40c0ff' },
                      { value: 'building-b', label: 'Building B', color: '#ff8c40' },
                      { value: 'building-c', label: 'Building C', color: '#80ff80' },
                      { value: 'building-d', label: 'Building D', color: '#ff4080' },
                      { value: 'building-e', label: 'Building E', color: '#c080ff' },
                    ];

                    const getPolygon = (d: unknown) => (d as BuildingData).polygon;
                    const getFillColor = (d: unknown) => (d as BuildingData).color;
                    const getElevation = (d: unknown) => (d as BuildingData).height;
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglSolidPolygon
                        id="solid-polygon-layer"
                        :data="buildings"
                        :get-polygon="getPolygon"
                        :get-fill-color="getFillColor"
                        :get-elevation="getElevation"
                        :extruded="true"
                        :wireframe="true"
                        :pickable="true"
                        :elevation-scale="1"
                      />
                    </VMap>
                  </template>`;

export function useDeckglSolidPolygonExample() {
  return {
    buildings: BUILDINGS,
    legendItems: LEGEND_ITEMS,
    getPolygon,
    getFillColor,
    getElevation,
    codeExample: CODE_EXAMPLE,
  };
}

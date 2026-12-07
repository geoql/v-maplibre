import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { CubeInstance } from '~/types/deckgl-simple-mesh';
import { CubeGeometry } from '@luma.gl/engine';

// Create a simple cube mesh
const CUBE_MESH = new CubeGeometry();

// Sample cube positions
const CUBES: CubeInstance[] = [
  {
    position: [-122.405, 37.785, 0],
    color: [64, 192, 255, 255],
    scale: 100,
    orientation: [0, 0, 0],
  },
  {
    position: [-122.4, 37.78, 0],
    color: [255, 140, 64, 255],
    scale: 150,
    orientation: [0, 0, 45],
  },
  {
    position: [-122.395, 37.775, 0],
    color: [128, 255, 128, 255],
    scale: 80,
    orientation: [0, 0, 90],
  },
  {
    position: [-122.41, 37.782, 0],
    color: [255, 64, 128, 255],
    scale: 120,
    orientation: [0, 0, 135],
  },
  {
    position: [-122.398, 37.788, 0],
    color: [192, 128, 255, 255],
    scale: 90,
    orientation: [0, 0, 180],
  },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'cube-1', label: 'Cube 1', color: '#40c0ff' },
  { value: 'cube-2', label: 'Cube 2', color: '#ff8c40' },
  { value: 'cube-3', label: 'Cube 3', color: '#80ff80' },
  { value: 'cube-4', label: 'Cube 4', color: '#ff4080' },
  { value: 'cube-5', label: 'Cube 5', color: '#c080ff' },
];

const getPosition = (d: unknown) => (d as CubeInstance).position;
const getColor = (d: unknown) => (d as CubeInstance).color;
const getScale = (d: unknown) => {
  const scale = (d as CubeInstance).scale;
  return [scale, scale, scale] as [number, number, number];
};
const getOrientation = (d: unknown) => (d as CubeInstance).orientation;

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglSimpleMesh } from '@geoql/v-maplibre/deck.gl';
                  import { CubeGeometry } from '@luma.gl/engine';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-122.4, 37.78],
                  zoom: 13,
                  pitch: 45,
                  };

                  // Create a cube mesh
                  const cubeMesh = new CubeGeometry();

                  interface CubeData {
                  position: [number, number, number];
                  color: [number, number, number, number];
                  scale: number;
                  orientation: [number, number, number];
                  }

                  const cubes: CubeData[] = [
                  { position: [-122.405, 37.785, 0], color: [64, 192, 255, 255], scale: 100, orientation: [0, 0, 0] },
                  { position: [-122.4, 37.78, 0], color: [255, 140, 64, 255], scale: 150, orientation: [0, 0, 45] },
                  ];

                  const legendItems: CategoryLegendItem[] = [
                    { value: 'cube-1', label: 'Cube 1', color: '#40c0ff' },
                    { value: 'cube-2', label: 'Cube 2', color: '#ff8c40' },
                    { value: 'cube-3', label: 'Cube 3', color: '#80ff80' },
                    { value: 'cube-4', label: 'Cube 4', color: '#ff4080' },
                    { value: 'cube-5', label: 'Cube 5', color: '#c080ff' },
                  ];

                  const getPosition = (d: unknown) => (d as CubeData).position;
                  const getColor = (d: unknown) => (d as CubeData).color;
                  const getScale = (d: unknown) => {
                  const scale = (d as CubeData).scale;
                  return [scale, scale, scale];
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglSimpleMesh
                      id="simple-mesh-layer"
                      :data="cubes"
                      :mesh="cubeMesh"
                      :get-position="getPosition"
                      :get-color="getColor"
                      :get-scale="getScale"
                      :get-orientation="getOrientation"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;

export function useDeckglSimpleMeshExample() {
  return {
    cubeMesh: CUBE_MESH,
    cubes: CUBES,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getColor,
    getScale,
    getOrientation,
    codeExample: CODE_EXAMPLE,
  };
}

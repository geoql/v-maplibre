import type { StationData } from '~/types/deckgl-scenegraph';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglScenegraph } from '@geoql/v-maplibre/deck.gl';
                  import { GLTFLoader } from '@loaders.gl/gltf';
                  import { registerLoaders } from '@loaders.gl/core';

                  // Register GLTFLoader globally
                  registerLoaders([GLTFLoader]);

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-122.4, 37.74],
                  zoom: 11,
                  pitch: 45,
                  };

                  // Animated box model from Khronos glTF samples
                  const MODEL_URL = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BoxAnimated/glTF-Binary/BoxAnimated.glb';

                  // BART stations data
                  const DATA_URL = 'https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/bart-stations.json';

                  const getPosition = (d) => d.coordinates;
                  const getOrientation = () => [0, Math.random() * 180, 90];
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglScenegraph
                      id="bart-stations"
                      :data="DATA_URL"
                      :scenegraph="MODEL_URL"
                      :get-position="getPosition"
                      :get-orientation="getOrientation"
                      :size-scale="500"
                      :_animations="{ '*': { speed: 5 } }"
                      :_lighting="'pbr'"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;

// Animated box model from Khronos glTF samples
const MODEL_URL =
  'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BoxAnimated/glTF-Binary/BoxAnimated.glb';

// BART stations data
const DATA_URL =
  'https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/bart-stations.json';

const getPosition = (d: unknown) => (d as StationData).coordinates;
const getOrientation = () =>
  [0, Math.random() * 180, 90] as [number, number, number];

export function useDeckglScenegraphExample() {
  return {
    modelUrl: MODEL_URL,
    dataUrl: DATA_URL,
    getPosition,
    getOrientation,
    codeExample: CODE_EXAMPLE,
  };
}

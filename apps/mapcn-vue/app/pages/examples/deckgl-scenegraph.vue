<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglScenegraph } from '@geoql/v-maplibre/deck.gl';
  import { GLTFLoader } from '@loaders.gl/gltf';
  import { registerLoaders } from '@loaders.gl/core';

  // Register GLTFLoader globally so deck.gl can find it
  registerLoaders([GLTFLoader]);

  usePageGeo({
    title: 'Scenegraph Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render 3D glTF/GLB models on the map.',
  });

  defineOgImage('SiteDoc', {
    title: 'Scenegraph Layer (deck.gl)',
    description: 'Render 3D glTF/GLB models on the map.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `scenegraph-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.74] as [number, number],
    zoom: 11,
    pitch: 45,
    bearing: 0,
  }));

  const { modelUrl, dataUrl, getPosition, getOrientation, codeExample } =
    useDeckglScenegraphExample();
</script>

<template>
  <ComponentDemo
    title="Scenegraph Layer (deck.gl)"
    description="Render animated glTF/GLB 3D models at data points with PBR lighting."
    :code="codeExample"
    registry="map-deckgl-mesh"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglScenegraph
            id="bart-stations"
            :data="dataUrl"
            :scenegraph="modelUrl"
            :get-position="getPosition"
            :get-orientation="getOrientation"
            :size-scale="500"
            :_animations="{ '*': { speed: 5 } }"
            :_lighting="'pbr'"
            :pickable="true"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

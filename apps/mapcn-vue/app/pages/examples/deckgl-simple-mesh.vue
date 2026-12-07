<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglSimpleMesh } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Simple Mesh Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render instanced 3D meshes on the map.',
  });

  defineOgImage('SiteDoc', {
    title: 'Simple Mesh Layer (deck.gl)',
    description: 'Render instanced 3D meshes on the map.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `simple-mesh-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 13,
    pitch: 45,
    bearing: 30,
  }));

  const {
    cubeMesh,
    cubes,
    legendItems,
    getPosition,
    getColor,
    getScale,
    getOrientation,
    codeExample,
  } = useDeckglSimpleMeshExample();
</script>

<template>
  <ComponentDemo
    title="Simple Mesh Layer (deck.gl)"
    description="Render instanced 3D meshes using luma.gl geometries or custom OBJ models."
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
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Mesh Instances"
            :layer-ids="['simple-mesh-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

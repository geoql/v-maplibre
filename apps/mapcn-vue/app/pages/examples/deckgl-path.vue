<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglPath } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Path Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render continuous paths with multiple vertices.',
  });

  defineOgImage('SiteDoc', {
    title: 'Path Layer (deck.gl)',
    description: 'Render continuous paths with multiple vertices.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `path-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.8] as [number, number],
    zoom: 11,
  }));

  const { pathData, legendItems, getPath, getColor, codeExample } =
    useDeckglPathExample();
</script>

<template>
  <ComponentDemo
    title="Path Layer (deck.gl)"
    description="Render continuous paths with multiple vertices for routes and trajectories."
    :code="codeExample"
    registry="map-deckgl-core"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglPath
            id="path-layer"
            :data="pathData"
            :get-path="getPath"
            :get-color="getColor"
            :get-width="4"
            :width-min-pixels="2"
            :pickable="true"
            :rounded="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Routes"
            :layer-ids="['path-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

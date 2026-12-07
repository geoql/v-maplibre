<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglLine } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Line Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render line segments between points.',
  });

  defineOgImage('SiteDoc', {
    title: 'Line Layer (deck.gl)',
    description: 'Render line segments between points.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `line-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.8] as [number, number],
    zoom: 11,
  }));

  const {
    lineData,
    legendItems,
    getSourcePosition,
    getTargetPosition,
    getColor,
    codeExample,
  } = useDeckglLineExample();
</script>

<template>
  <ComponentDemo
    title="Line Layer (deck.gl)"
    description="Render line segments between source and target positions."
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
          <VLayerDeckglLine
            id="line-layer"
            :data="lineData"
            :get-source-position="getSourcePosition"
            :get-target-position="getTargetPosition"
            :get-color="getColor"
            :get-width="3"
            :pickable="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Line Segments"
            :layer-ids="['line-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

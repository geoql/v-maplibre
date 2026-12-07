<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglArc } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Arc Layer (deck.gl) - mapcn-vue Examples',
    description: 'Origin-destination arc visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Arc Layer (deck.gl)',
    description: 'Origin-destination arc visualization.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `arc-example-${mapId}`,
    style: mapStyle.value,
    center: [0, 30] as [number, number],
    zoom: 1.5,
  }));

  const {
    arcData,
    legendItems,
    getSourcePosition,
    getTargetPosition,
    getSourceColor,
    getTargetColor,
    codeExample,
  } = useDeckglArcExample();
</script>

<template>
  <ComponentDemo
    title="Arc Layer (deck.gl)"
    description="Origin-destination arc visualization with great circle paths."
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
          <VLayerDeckglArc
            id="arcs"
            :data="arcData"
            :get-source-position="getSourcePosition"
            :get-target-position="getTargetPosition"
            :get-source-color="getSourceColor"
            :get-target-color="getTargetColor"
            :get-width="2"
            :great-circle="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Arc Endpoints"
            :layer-ids="['arcs']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

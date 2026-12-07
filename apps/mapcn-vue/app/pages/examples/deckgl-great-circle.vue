<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGreatCircle } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Great Circle Layer (deck.gl) - mapcn-vue Examples',
    description: 'Great circle arcs for global flight paths.',
  });

  defineOgImage('SiteDoc', {
    title: 'Great Circle Layer (deck.gl)',
    description: 'Great circle arcs for global flight paths.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `great-circle-example-${mapId}`,
    style: mapStyle.value,
    center: [0, 30] as [number, number],
    zoom: 1.5,
  }));

  const {
    flightData,
    legendItems,
    getSourcePosition,
    getTargetPosition,
    getSourceColor,
    getTargetColor,
    codeExample,
  } = useGreatCircleExample();
</script>

<template>
  <ComponentDemo
    title="Great Circle Layer (deck.gl)"
    description="Great circle arcs showing the shortest path between points on Earth."
    :code="codeExample"
    registry="map-deckgl-geo"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglGreatCircle
            id="great-circle-layer"
            :data="flightData"
            :get-source-position="getSourcePosition"
            :get-target-position="getTargetPosition"
            :get-source-color="getSourceColor"
            :get-target-color="getTargetColor"
            :get-stroke-width="3"
            :pickable="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Flight Destinations"
            :layer-ids="['great-circle-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

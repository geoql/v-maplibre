<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Scatterplot (deck.gl) - mapcn-vue Examples',
    description: 'High-performance scatterplot visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Scatterplot (deck.gl)',
    description: 'High-performance scatterplot visualization.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `scatterplot-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.8] as [number, number],
    zoom: 11,
  }));

  const {
    scatterData,
    legendItems,
    getPosition,
    getRadius,
    getFillColor,
    codeExample,
  } = useDeckglScatterplotExample();
</script>

<template>
  <ComponentDemo
    title="Scatterplot (deck.gl)"
    description="High-performance WebGL scatterplot rendering thousands of points."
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
          <VLayerDeckglScatterplot
            id="scatterplot"
            :data="scatterData"
            :get-position="getPosition"
            :get-radius="getRadius"
            :get-fill-color="getFillColor"
            :radius-min-pixels="3"
            :radius-max-pixels="30"
            :opacity="0.8"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="Point Categories"
            :layer-ids="['scatterplot']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

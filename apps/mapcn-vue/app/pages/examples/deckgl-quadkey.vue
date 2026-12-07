<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglQuadkey } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Quadkey Layer (deck.gl) - mapcn-vue Examples',
    description: 'Visualize data using Bing Maps Quadkey tiles.',
  });

  defineOgImage('SiteDoc', {
    title: 'Quadkey Layer (deck.gl)',
    description: 'Visualize data using Bing Maps Quadkey tiles.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  // Center on Sacramento where the quadkey data is located
  const mapOptions = computed(() => ({
    container: `quadkey-example-${mapId}`,
    style: mapStyle.value,
    center: [-121.5, 38.56] as [number, number],
    zoom: 11,
    pitch: 45,
    bearing: 0,
  }));

  const {
    quadkeyData,
    legendItems,
    getQuadkey,
    getElevation,
    getFillColor,
    codeExample,
  } = useDeckglQuadkeyExample();
</script>

<template>
  <ComponentDemo
    title="Quadkey Layer (deck.gl)"
    description="Render data indexed using Bing Maps Quadkey tile system."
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
          <VControlLegend
            :layer-ids="['quadkey-layer']"
            position="bottom-left"
            type="category"
            title="Category"
            :items="legendItems"
            :interactive="false"
          />
          <VLayerDeckglQuadkey
            id="quadkey-layer"
            :data="quadkeyData"
            :get-quadkey="getQuadkey"
            :get-fill-color="getFillColor"
            :get-elevation="getElevation"
            :extruded="true"
            :pickable="true"
            :auto-highlight="true"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

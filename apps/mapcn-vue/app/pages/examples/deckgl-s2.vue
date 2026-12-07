<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglS2 } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'S2 Layer (deck.gl) - mapcn-vue Examples',
    description: 'Visualize data using Google S2 geometry cells.',
  });

  defineOgImage('SiteDoc', {
    title: 'S2 Layer (deck.gl)',
    description: 'Visualize data using Google S2 geometry cells.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `s2-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 10,
    pitch: 45,
    bearing: 0,
  }));

  const {
    s2Data,
    legendItems,
    getS2Token,
    getElevation,
    getFillColor,
    codeExample,
  } = useDeckglS2Example();
</script>

<template>
  <ComponentDemo
    title="S2 Layer (deck.gl)"
    description="Render data using Google S2 geometry spherical cells for uniform global coverage."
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
            :layer-ids="['s2-layer']"
            position="bottom-left"
            type="category"
            title="Density"
            :items="legendItems"
            :interactive="false"
          />
          <VLayerDeckglS2
            id="s2-layer"
            :data="s2Data"
            :get-s2-token="getS2Token"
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

<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGeohash } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Geohash Layer (deck.gl) - mapcn-vue Examples',
    description: 'Visualize data using Geohash spatial indexing.',
  });

  defineOgImage('SiteDoc', {
    title: 'Geohash Layer (deck.gl)',
    description: 'Visualize data using Geohash spatial indexing.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `geohash-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 10,
    pitch: 45,
    bearing: 0,
  }));

  const {
    geohashData,
    legendItems,
    getGeohash,
    getElevation,
    getFillColor,
    codeExample,
  } = useGeohashExample();
</script>

<template>
  <ComponentDemo
    title="Geohash Layer (deck.gl)"
    description="Visualize spatially indexed data using Geohash encoding with automatic cell boundaries."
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
            :layer-ids="['geohash-layer']"
            position="bottom-left"
            type="gradient"
            title="Cell Value"
            :items="legendItems"
            :interactive="false"
          />
          <VLayerDeckglGeohash
            id="geohash-layer"
            :data="geohashData"
            :get-geohash="getGeohash"
            :get-fill-color="getFillColor"
            :get-elevation="getElevation"
            :extruded="true"
            :pickable="true"
            :auto-highlight="true"
            :elevation-scale="1"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

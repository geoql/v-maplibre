<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGeojson } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoJSON Layer (deck.gl) - mapcn-vue Examples',
    description: 'Render GeoJSON data with deck.gl for high performance.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoJSON Layer (deck.gl)',
    description: 'Render GeoJSON data with deck.gl for high performance.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `deckgl-geojson-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 11,
    pitch: 45,
  }));

  const {
    geojsonData,
    legendItems,
    getFillColor,
    getLineColor,
    getElevation,
    codeExample,
  } = useDeckglGeojsonExample();
</script>

<template>
  <ComponentDemo
    title="GeoJSON Layer (deck.gl)"
    description="High-performance GeoJSON rendering with 3D extrusion support."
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
          <VLayerDeckglGeojson
            id="deckgl-geojson-layer"
            :data="geojsonData"
            :get-fill-color="getFillColor"
            :get-line-color="getLineColor"
            :get-elevation="getElevation"
            :extruded="true"
            :stroked="true"
            :filled="true"
            :line-width-min-pixels="2"
            :pickable="true"
          />
          <VControlLegend
            position="bottom-left"
            type="category"
            title="GeoJSON Features"
            :layer-ids="['deckgl-geojson-layer']"
            :items="legendItems"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

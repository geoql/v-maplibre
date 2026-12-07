<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglGrid } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Grid Layer (deck.gl) - mapcn-vue Examples',
    description: '3D grid aggregation visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Grid Layer (deck.gl)',
    description: '3D grid aggregation visualization.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `grid-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 11,
    pitch: 45,
    bearing: -17,
  }));

  const { gridData, legendItems, getPosition, codeExample } = useGridExample();
</script>

<template>
  <ComponentDemo
    title="Grid Layer (deck.gl)"
    description="3D square grid aggregation for point data visualization."
    :code="codeExample"
    registry="map-deckgl-aggregation"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglGrid
            id="grid-layer"
            :data="gridData"
            :get-position="getPosition"
            :cell-size="200"
            :elevation-scale="50"
            :elevation-range="[0, 1000]"
            :extruded="true"
            :pickable="true"
            :color-range="[
              [255, 255, 204],
              [199, 233, 180],
              [127, 205, 187],
              [65, 182, 196],
              [44, 127, 184],
              [37, 52, 148],
            ]"
          />
          <VControlLegend
            :layer-ids="['grid-layer']"
            position="bottom-left"
            type="gradient"
            title="Point Density"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

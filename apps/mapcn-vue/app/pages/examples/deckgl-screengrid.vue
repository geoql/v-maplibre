<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglScreenGrid } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Screen Grid Layer (deck.gl) - mapcn-vue Examples',
    description: 'Screen-space grid aggregation visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Screen Grid Layer (deck.gl)',
    description: 'Screen-space grid aggregation visualization.',
    category: 'deck.gl',
  });

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `screengrid-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 11,
  }));

  const { screenGridData, legendItems, getPosition, getWeight, codeExample } =
    useScreenGridExample();
</script>

<template>
  <ComponentDemo
    title="Screen Grid Layer (deck.gl)"
    description="Screen-space grid aggregation for high-performance density visualization."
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
          <VLayerDeckglScreenGrid
            id="screengrid-layer"
            :data="screenGridData"
            :get-position="getPosition"
            :get-weight="getWeight"
            :cell-size-pixels="20"
            :color-range="[
              [255, 255, 178, 25],
              [254, 217, 118, 85],
              [254, 178, 76, 127],
              [253, 141, 60, 170],
              [240, 59, 32, 212],
              [189, 0, 38, 255],
            ]"
            :pickable="true"
          />
          <VControlLegend
            :layer-ids="['screengrid-layer']"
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

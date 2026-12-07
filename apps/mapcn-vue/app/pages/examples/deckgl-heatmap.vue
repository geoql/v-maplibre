<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglHeatmap } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Heatmap (deck.gl) - mapcn-vue Examples',
    description: 'Density heatmap visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Heatmap (deck.gl)',
    description: 'Density heatmap visualization.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `heatmap-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.8] as [number, number],
    zoom: 11,
  }));

  const { heatmapData, legendItems, getPosition, getWeight, codeExample } =
    useHeatmapExample();
</script>

<template>
  <ComponentDemo
    title="Heatmap (deck.gl)"
    description="Density heatmap visualization showing point concentrations."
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
          <VLayerDeckglHeatmap
            id="heatmap"
            :data="heatmapData"
            :get-position="getPosition"
            :get-weight="getWeight"
            :radius-pixels="30"
            :intensity="1"
            :threshold="0.03"
            :color-range="[
              [255, 255, 178],
              [254, 217, 118],
              [254, 178, 76],
              [253, 141, 60],
              [240, 59, 32],
              [189, 0, 38],
            ]"
          />
          <VControlLegend
            :layer-ids="['heatmap']"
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

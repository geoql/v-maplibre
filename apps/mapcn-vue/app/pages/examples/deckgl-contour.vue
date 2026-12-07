<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglContour } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Contour Layer (deck.gl) - mapcn-vue Examples',
    description: 'Contour lines for density visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Contour Layer (deck.gl)',
    description: 'Contour lines for density visualization.',
    category: 'deck.gl',
  });

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `contour-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 11,
  }));

  const {
    contourData,
    contours,
    cellSize,
    legendItems,
    getPosition,
    codeExample,
  } = useDeckglContourExample();
</script>

<template>
  <ComponentDemo
    title="Contour Layer (deck.gl)"
    description="Contour lines showing density thresholds for point data."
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
          <VLayerDeckglContour
            id="contour-layer"
            :data="contourData"
            :get-position="getPosition"
            :contours="contours"
            :cell-size="cellSize"
            :pickable="true"
          />
          <VControlLegend
            :layer-ids="['contour-layer']"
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

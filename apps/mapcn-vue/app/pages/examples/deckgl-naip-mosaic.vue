<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerMosaic } from '@geoql/v-maplibre/geotiff';

  usePageGeo({
    title: 'NAIP Mosaic - mapcn-vue Examples',
    description:
      'Client-side COG mosaic of NAIP imagery from Microsoft Planetary Computer with multiple render modes.',
  });

  const { mapStyle } = useMapStyle();

  defineOgImage('SiteDoc', {
    title: 'NAIP Mosaic',
    description:
      'Client-side COG mosaic of NAIP imagery from Microsoft Planetary Computer with multiple render modes.',
    category: 'deck.gl',
  });

  const {
    mapOptions,
    onMapLoaded,
    renderMode,
    ndviRange,
    showNdviSlider,
    loading,
    error,
    stacItems,
    legendItems,
    handleSourceLoad,
    handleError,
    updateRenderMode,
    updateNdviRange,
    codeExample,
  } = useNaipMosaicExample();
</script>

<template>
  <ComponentDemo
    title="NAIP Mosaic"
    description="Client-side mosaic of NAIP aerial imagery from Microsoft Planetary Computer. All rendering happens in the browser with no server required."
    :code="codeExample"
    registry="map-deckgl-raster"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onMapLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VControlLegend
            :layer-ids="['naip-mosaic']"
            position="bottom-left"
            type="category"
            title="Render Mode"
            :items="legendItems"
            :interactive="false"
          />

          <VLayerMosaic
            v-if="stacItems.length > 0"
            id="naip-mosaic"
            :sources="stacItems"
            :render-mode="renderMode"
            :ndvi-range="ndviRange"
            @source-load="handleSourceLoad"
            @error="handleError"
          />
        </VMap>
      </ClientOnly>

      <ExamplesNaipPanel
        :loading="loading"
        :error="error"
        :item-count="stacItems.length"
        :render-mode="renderMode"
        :ndvi-range="ndviRange"
        :show-ndvi-slider="showNdviSlider"
        @update:render-mode="updateRenderMode"
        @update:ndvi-range="updateNdviRange"
      />
    </div>
  </ComponentDemo>
</template>

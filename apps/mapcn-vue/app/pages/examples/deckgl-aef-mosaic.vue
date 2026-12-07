<script setup lang="ts">
  /**
   * AEF Mosaic — Vue port of
   * https://github.com/developmentseed/deck.gl-raster/tree/main/examples/aef-mosaic
   *
   * Faithful 1:1 port: int8 Texture2DArray upload in getTileData + custom
   * SampleAefRgb GPU shader module in renderTile. The CPU never dequantizes
   * — the shader samples 3 bands per fragment, dequantizes, rescales.
   */
  usePageGeo({
    title: 'AEF Mosaic - mapcn-vue Examples',
    description:
      'AlphaEarth Foundations embedding mosaic via VLayerZarr. Int8 Texture2DArray + GPU dequant + RGB band tuning across 9 annual snapshots (2017–2025).',
  });

  defineOgImage('SiteDoc', {
    title: 'AEF Mosaic',
    description:
      'AlphaEarth Foundations embedding mosaic rendered with deck.gl-raster ZarrLayer + custom GPU shader.',
    category: 'deck.gl',
  });

  const {
    mapProps,
    mapHandlers,
    controlsProps,
    controlsHandlers,
    shaderProps,
    shaderHandlers,
    codeExample,
  } = useAefMosaicExample();
</script>

<template>
  <ComponentDemo
    title="AEF Mosaic"
    description="AlphaEarth Foundations embedding mosaic — int8 Texture2DArray + custom GPU shader sampling 3 of 64 bands per fragment. Annual snapshots 2017–2025."
    :code="codeExample"
    registry="map-deckgl-raster"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesAefMosaicMapCanvas v-bind="mapProps" v-on="mapHandlers" />
      </ClientOnly>

      <MapPanel title="AEF Mosaic" panel-width="w-80">
        <ExamplesAefMosaicControlsPanel
          v-bind="controlsProps"
          v-on="controlsHandlers"
        />

        <ExamplesAefMosaicShaderPanel
          v-bind="shaderProps"
          v-on="shaderHandlers"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

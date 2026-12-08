<script setup lang="ts">
  import { VMap, VControlScale, VLayerMaplibreRaster } from '@geoql/v-maplibre';
  import '@geoql/maplibre-gl-compare/style.css';
  import type { SpectralDemoProps } from '~/types/defense-spectral';

  const props = defineProps<SpectralDemoProps>();

  const {
    containerRef,
    satellite,
    beforeMapOptions,
    afterMapOptions,
    beforeLayer,
    afterLayer,
    beforeLabels,
    afterLabels,
    onBeforeMapLoaded,
    onAfterMapLoaded,
  } = useSpectralDemo(() => props);
</script>

<template>
  <div ref="containerRef" class="relative size-full overflow-hidden">
    <VMap
      :options="beforeMapOptions"
      class="absolute inset-0"
      @loaded="onBeforeMapLoaded"
    >
      <VLayerMaplibreRaster
        source-id="satellite-src"
        layer-id="satellite-layer"
        :source="satellite"
        :layer="beforeLayer"
        :before="beforeLabels"
      />
    </VMap>
    <VMap
      :options="afterMapOptions"
      class="absolute inset-0"
      @loaded="onAfterMapLoaded"
    >
      <VControlScale position="bottom-left" />
      <VLayerMaplibreRaster
        source-id="satellite-src"
        layer-id="satellite-layer"
        :source="satellite"
        :layer="afterLayer"
        :before="afterLabels"
      />
    </VMap>
  </div>
</template>

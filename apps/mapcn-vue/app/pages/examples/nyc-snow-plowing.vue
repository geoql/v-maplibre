<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreCustom,
    VLayerMaplibreGeojson,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { PLOW_STATUS_LEGEND, SNOW_PRIORITY_LEGEND } from '~/types/nyc-snow';

  usePageGeo({
    title: 'NYC Snow Plowing - mapcn-vue Examples',
    description:
      '3D visualization of snow accumulation on NYC streets using DSNY data.',
  });

  defineOgImage('SiteDoc', {
    title: 'NYC Snow Plowing',
    description:
      '3D visualization of snow accumulation on NYC streets using DSNY data.',
    category: 'Examples',
  });

  const {
    borough,
    mapOptions,
    snowLayer,
    snowSource,
    extrusionLayer,
    handleMapLoad,
    panelProps,
    panelHandlers,
    codeExample,
  } = useNycSnowPlowingExample();
</script>

<template>
  <ComponentDemo
    title="NYC Snow Plowing"
    description="3D visualization of snow accumulation on NYC streets. Fetches real DSNY street geometry from NYC Open Data, simulates plow status and snow depth."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden bg-black">
      <ClientOnly>
        <VMap
          :key="`snow-${borough}`"
          :options="mapOptions"
          class="size-full"
          @loaded="handleMapLoad"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerMaplibreCustom :layer="snowLayer" before="snow-extrusion" />
          <VLayerMaplibreGeojson
            source-id="snow-streets"
            layer-id="snow-extrusion"
            :source="snowSource"
            :layer="extrusionLayer"
          />
          <VControlLegend
            :layer-ids="['snow-extrusion']"
            position="bottom-left"
            type="gradient"
            title="Plow Status"
            :items="[PLOW_STATUS_LEGEND]"
            :interactive="false"
          />
          <VControlLegend
            :layer-ids="['snow-extrusion']"
            position="bottom-left"
            type="category"
            title="Snow Priority"
            :items="SNOW_PRIORITY_LEGEND"
            :interactive="false"
          />
        </VMap>
        <template #fallback>
          <div class="size-full bg-black"></div>
        </template>
      </ClientOnly>

      <ExamplesNycSnowPlowingPanel v-bind="panelProps" v-on="panelHandlers" />

      <div
        class="absolute bottom-4 right-4 text-xs text-muted-foreground bg-background/70 px-2 py-1 rounded"
      >
        Data: NYC Open Data (DSNY)
      </div>
    </div>
  </ComponentDemo>
</template>

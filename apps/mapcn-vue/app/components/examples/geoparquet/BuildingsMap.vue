<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type {
    GeoParquetBuildingsMapEmits,
    GeoParquetBuildingsMapProps,
  } from '~/types/geoparquet';

  const props = defineProps<GeoParquetBuildingsMapProps>();

  const emit = defineEmits<GeoParquetBuildingsMapEmits>();

  const {
    mapStyle,
    mapOptions,
    outlineSource,
    pendingOutline,
    loadedOutline,
    buildingLayer,
    buildingSources,
    legendItems,
    onLoaded,
  } = useGeoParquetBuildingsMap(props, emit);
</script>

<template>
  <ClientOnly>
    <VMap
      :key="mapStyle"
      :options="mapOptions"
      class="size-full"
      @loaded="onLoaded"
    >
      <VControlNavigation position="top-right" />
      <VControlScale position="bottom-left" />
      <VControlLegend
        :layer-ids="['geoparquet-groups-loaded']"
        position="bottom-right"
        type="category"
        title="Building use"
        :items="legendItems"
        :interactive="false"
      />
      <VLayerMaplibreGeojson
        source-id="geoparquet-groups"
        layer-id="geoparquet-groups-pending"
        :source="outlineSource"
        :layer="pendingOutline"
      />
      <VLayerMaplibreGeojson
        source-id="geoparquet-groups"
        layer-id="geoparquet-groups-loaded"
        :source="outlineSource"
        :layer="loadedOutline"
      />
      <!-- One source per row group: a group is added once and never rewritten. -->
      <VLayerMaplibreGeojson
        v-for="group in buildingSources"
        :key="group.index"
        :source-id="`geoparquet-buildings-${group.index}`"
        :layer-id="`geoparquet-buildings-${group.index}`"
        :source="group.source"
        :layer="buildingLayer"
        before="geoparquet-groups-pending"
      />
    </VMap>
    <template #fallback>
      <div class="size-full bg-muted/30" />
    </template>
  </ClientOnly>
</template>

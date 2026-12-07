<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
    VMarker,
  } from '@geoql/v-maplibre';
  import type {
    ProximityMapContainerEmits,
    ProximityMapContainerProps,
  } from '~/types/proximity';

  defineProps<ProximityMapContainerProps>();
  const emit = defineEmits<ProximityMapContainerEmits>();
</script>

<template>
  <VMap
    :key="mapKey"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreGeojson
      v-if="mapLoaded && linesWithColor.features.length > 0"
      source-id="proximity-connections"
      layer-id="connection-lines"
      :source="{ type: 'geojson', data: linesWithColor }"
      :layer="{
        id: 'connection-lines',
        type: 'line',
        source: 'proximity-connections',
        paint: {
          'line-color': ['get', 'lineColor'],
          'line-width': 2,
          'line-dasharray': [4, 4],
        },
      }"
    />

    <VMarker
      v-for="loc in locationMarkers"
      :key="loc.id"
      :coordinates="loc.coordinates"
      :options="loc.markerOptions"
      @click="emit('markerClick', loc.id)"
    />

    <VControlLegend
      :layer-ids="['connection-lines']"
      type="category"
      :items="distanceLegendItems"
      title="Road Distance"
      position="bottom-left"
      :interactive="false"
    />
  </VMap>
</template>

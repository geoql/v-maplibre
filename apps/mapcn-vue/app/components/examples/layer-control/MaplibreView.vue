<script setup lang="ts">
  import {
    VControlLayer,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type {
    LayerControlMapViewEmits,
    LayerControlMaplibreViewProps,
  } from '~/types/layer-control';

  defineProps<LayerControlMaplibreViewProps>();
  const emit = defineEmits<LayerControlMapViewEmits>();
</script>

<template>
  <VMap
    :key="`maplibre-${mapKey}`"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreGeojson
      source-id="states-layer-control"
      layer-id="states-fill"
      :source="{ type: 'geojson', data: statesGeoJson }"
      :layer="{
        id: 'states-fill',
        type: 'fill',
        source: 'states-layer-control',
        paint: {
          'fill-color': '#627BC1',
          'fill-opacity': 0.5,
        },
      }"
    />

    <VControlLayer
      layer-id="states-fill"
      title="US States Layer"
      position="bottom-right"
      :visible="true"
      :opacity="0.5"
    />
  </VMap>
</template>

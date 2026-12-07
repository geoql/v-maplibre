<script setup lang="ts">
  import {
    VControlLayerGroup,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type {
    LayerControlGroupViewProps,
    LayerControlMapViewEmits,
  } from '~/types/layer-control';

  defineProps<LayerControlGroupViewProps>();
  const emit = defineEmits<LayerControlMapViewEmits>();
</script>

<template>
  <VMap
    :key="`group-${mapKey}`"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreGeojson
      source-id="states-layer-group"
      layer-id="states-fill-group"
      :source="{ type: 'geojson', data: statesGeoJson }"
      :layer="{
        id: 'states-fill-group',
        type: 'fill',
        source: 'states-layer-group',
        paint: {
          'fill-color': '#627BC1',
          'fill-opacity': 0.5,
        },
      }"
    />

    <VLayerMaplibreGeojson
      source-id="states-layer-group"
      layer-id="states-outline-group"
      :source="{ type: 'geojson', data: statesGeoJson }"
      :layer="{
        id: 'states-outline-group',
        type: 'line',
        source: 'states-layer-group',
        paint: {
          'line-color': '#627BC1',
          'line-width': 2,
        },
      }"
    />

    <VControlLayerGroup
      :layers="layerGroupConfig"
      title="Map Layers"
      position="bottom-right"
      :collapsible="true"
    />
  </VMap>
</template>

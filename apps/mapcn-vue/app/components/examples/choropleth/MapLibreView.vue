<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type {
    ChoroplethMapLibreViewProps,
    ChoroplethMapViewEmits,
  } from '~/types/choropleth';

  defineProps<ChoroplethMapLibreViewProps>();
  const emit = defineEmits<ChoroplethMapViewEmits>();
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
      source-id="states-choropleth"
      layer-id="states-fill"
      :source="{ type: 'geojson', data: statesGeoJson }"
      :layer="{
        id: 'states-fill',
        type: 'fill',
        source: 'states-choropleth',
        paint: {
          'fill-color': ['get', 'fillColor'],
          'fill-opacity': 0.8,
        },
      }"
    />

    <VLayerMaplibreGeojson
      source-id="states-choropleth-line"
      layer-id="states-line"
      :source="{ type: 'geojson', data: statesGeoJson }"
      :layer="{
        id: 'states-line',
        type: 'line',
        source: 'states-choropleth-line',
        paint: {
          'line-color': isDark ? '#6b7280' : '#374151',
          'line-width': 0.5,
        },
      }"
    />

    <VControlLegend
      :layer-ids="['states-fill']"
      type="table"
      :items="tableLegendItems"
      title="Unemployment Rate (%)"
      position="bottom-left"
      :interactive="false"
    />
  </VMap>
</template>

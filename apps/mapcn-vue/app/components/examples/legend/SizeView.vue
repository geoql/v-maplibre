<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type { LegendMapViewEmits, LegendSizeViewProps } from '~/types/legend';

  defineProps<LegendSizeViewProps>();
  const emit = defineEmits<LegendMapViewEmits>();
</script>

<template>
  <VMap
    :key="`size-${mapKey}`"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreGeojson
      source-id="cities-legend"
      layer-id="cities-circles"
      :source="{ type: 'geojson', data: citiesGeoJson }"
      :layer="{
        id: 'cities-circles',
        type: 'circle',
        source: 'cities-legend',
        paint: {
          'circle-radius': [
            'match',
            ['get', 'popClass'],
            'large',
            20,
            'medium',
            14,
            'small',
            8,
            6,
          ],
          'circle-color': '#3b82f6',
          'circle-stroke-color': '#ffffff',
          'circle-stroke-width': 2,
          'circle-opacity': 0.8,
        },
      }"
    />

    <VControlLegend
      :layer-ids="['cities-circles']"
      type="size"
      :items="sizeLegendItems"
      title="City Population"
      :interactive="false"
      position="bottom-left"
    />
  </VMap>
</template>

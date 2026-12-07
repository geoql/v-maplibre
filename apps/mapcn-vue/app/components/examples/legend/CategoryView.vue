<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type {
    LegendCategoryViewEmits,
    LegendCategoryViewProps,
  } from '~/types/legend';

  defineProps<LegendCategoryViewProps>();
  const emit = defineEmits<LegendCategoryViewEmits>();
</script>

<template>
  <VMap
    :key="`category-${mapKey}`"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreGeojson
      source-id="regions-legend"
      layer-id="regions-fill"
      :source="{ type: 'geojson', data: statesGeoJson }"
      :layer="{
        id: 'regions-fill',
        type: 'fill',
        source: 'regions-legend',
        paint: {
          'fill-color': [
            'match',
            ['get', 'region'],
            'West',
            '#e41a1c',
            'Southwest',
            '#377eb8',
            'Midwest',
            '#4daf4a',
            'Southeast',
            '#984ea3',
            'Northeast',
            '#ff7f00',
            '#999999',
          ],
          'fill-opacity': 0.7,
        },
      }"
    />

    <VLayerMaplibreGeojson
      source-id="regions-legend"
      layer-id="regions-line"
      :source="{ type: 'geojson', data: statesGeoJson }"
      :layer="{
        id: 'regions-line',
        type: 'line',
        source: 'regions-legend',
        paint: {
          'line-color': '#ffffff',
          'line-width': 1,
        },
      }"
    />

    <VControlLegend
      :layer-ids="['regions-fill']"
      type="category"
      :items="categoryLegendItems"
      property="fill-color"
      title="US Regions"
      :interactive="true"
      position="bottom-left"
      @filter-change="emit('filterChange', $event)"
    />
  </VMap>
</template>

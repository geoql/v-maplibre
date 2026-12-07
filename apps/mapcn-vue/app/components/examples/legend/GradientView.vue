<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreGeojson,
    VMap,
  } from '@geoql/v-maplibre';
  import type {
    LegendGradientViewProps,
    LegendMapViewEmits,
  } from '~/types/legend';

  defineProps<LegendGradientViewProps>();
  const emit = defineEmits<LegendMapViewEmits>();
</script>

<template>
  <VMap
    :key="`gradient-${mapKey}`"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreGeojson
      source-id="density-legend"
      layer-id="density-fill"
      :source="{ type: 'geojson', data: statesWithDensity }"
      :layer="{
        id: 'density-fill',
        type: 'fill',
        source: 'density-legend',
        paint: {
          'fill-color': [
            'interpolate',
            ['linear'],
            ['get', 'density'],
            0,
            '#ffffcc',
            100,
            '#a1dab4',
            200,
            '#41b6c4',
            350,
            '#2c7fb8',
            500,
            '#253494',
          ],
          'fill-opacity': 0.8,
        },
      }"
    />

    <VLayerMaplibreGeojson
      source-id="density-legend"
      layer-id="density-line"
      :source="{ type: 'geojson', data: statesWithDensity }"
      :layer="{
        id: 'density-line',
        type: 'line',
        source: 'density-legend',
        paint: {
          'line-color': '#ffffff',
          'line-width': 1,
        },
      }"
    />

    <VControlLegend
      :layer-ids="['density-fill']"
      type="gradient"
      :items="[gradientLegendItem]"
      title="Population Density"
      :interactive="false"
      position="bottom-left"
    />
  </VMap>
</template>

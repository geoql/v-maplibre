<script setup lang="ts">
  import {
    VLayerDeckglHeatmap,
    VLayerDeckglScatterplot,
  } from '@geoql/v-maplibre/deck.gl';
  import type { FloodLayersEmits, FloodLayersProps } from '~/types/flood';

  defineProps<FloodLayersProps>();
  const emit = defineEmits<FloodLayersEmits>();
</script>

<template>
  <VLayerDeckglHeatmap
    v-if="hasData"
    id="floods-heat"
    :data="rawFloodPoints"
    :get-position="getPosition"
    :get-weight="getHeatmapWeight"
    :radius-pixels="40"
    :intensity="1.5"
    :threshold="0.03"
    :color-range="heatmapColorRange"
    :aggregation="'SUM'"
    :opacity="0.9"
    :visible="showHeatmap"
  />
  <VLayerDeckglScatterplot
    v-if="hasData"
    id="floods"
    :data="rawFloodPoints"
    :get-position="getPosition"
    :get-radius="getRadius"
    :get-fill-color="getFillColor"
    :radius-min-pixels="3"
    :radius-max-pixels="25"
    :opacity="0.85"
    :pickable="true"
    :stroked="true"
    :get-line-color="dotStrokeColor"
    :line-width-min-pixels="1"
    :antialiasing="true"
    :visible="showScatterplot"
    @click="emit('layerClick', $event)"
  />
</template>

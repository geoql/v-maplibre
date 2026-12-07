<script setup lang="ts">
  import { VControlLegend } from '@geoql/v-maplibre';
  import type { FloodLegendsProps } from '~/types/flood';

  defineProps<FloodLegendsProps>();
</script>

<template>
  <VControlLegend
    v-if="showHeatmap"
    :layer-ids="['floods-heat']"
    position="bottom-left"
    type="gradient"
    title="Flood Density"
    :items="gradientLegendItems"
    :interactive="false"
  />
  <VControlLegend
    v-if="showScatterplot"
    :layer-ids="['floods']"
    position="bottom-left"
    type="category"
    title="Flood Area"
    :items="categoryLegendItems"
    :interactive="false"
  />
</template>

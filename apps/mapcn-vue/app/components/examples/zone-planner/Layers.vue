<script setup lang="ts">
  import type { ZonePlannerLayersProps } from '~/types/defense-zone-planner';

  const props = defineProps<ZonePlannerLayersProps>();

  const { polygonCentroid } = useZonePlanner();

  useZonePlannerLayers(() => props, polygonCentroid);
</script>

<template>
  <slot></slot>
</template>

<script setup lang="ts">
  import type {
    SensorNetworkLayersEmits,
    SensorNetworkLayersProps,
  } from '~/types/defense-sensor';
  import { useSensorNetworkLayers } from '~/composables/use-sensor-network-layers';

  const props = defineProps<SensorNetworkLayersProps>();

  const emit = defineEmits<SensorNetworkLayersEmits>();

  useSensorNetworkLayers(props, emit);
</script>

<template>
  <slot />
</template>

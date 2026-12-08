<script setup lang="ts">
  import type { DroneC2LayersProps } from '~/types/defense-drone-c2';

  const props = defineProps<DroneC2LayersProps>();

  useDroneC2Layers(() => props);
</script>

<template>
  <slot></slot>
</template>

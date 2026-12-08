<script setup lang="ts">
  import type { DroneLayersProps } from '~/types/drone';

  const props = defineProps<DroneLayersProps>();

  useDroneLayers(() => props);
</script>

<template>
  <slot></slot>
</template>

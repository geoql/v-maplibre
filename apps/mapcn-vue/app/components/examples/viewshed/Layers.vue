<script setup lang="ts">
  import type { ViewshedLayersProps } from '~/types/defense-viewshed';

  const props = defineProps<ViewshedLayersProps>();

  useViewshedLayers(() => props);
</script>

<template>
  <slot></slot>
</template>

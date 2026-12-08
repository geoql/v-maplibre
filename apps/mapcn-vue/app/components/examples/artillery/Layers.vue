<script setup lang="ts">
  import type { ArtilleryLayersProps } from '~/types/defense-artillery';

  const props = defineProps<ArtilleryLayersProps>();

  useArtilleryLayers(() => props);
</script>

<template>
  <slot></slot>
</template>

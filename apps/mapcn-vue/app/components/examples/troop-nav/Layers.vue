<script setup lang="ts">
  import type { TroopNavLayersProps } from '~/types/defense-troop-nav';

  const props = defineProps<TroopNavLayersProps>();

  useTroopNavLayers(() => props);
</script>

<template>
  <slot></slot>
</template>

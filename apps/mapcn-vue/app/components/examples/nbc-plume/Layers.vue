<script setup lang="ts">
  import type { NbcPlumeLayersProps } from '~/types/defense-nbc';

  const props = defineProps<NbcPlumeLayersProps>();

  useNbcPlumeLayers(() => props);
</script>

<template>
  <slot></slot>
</template>

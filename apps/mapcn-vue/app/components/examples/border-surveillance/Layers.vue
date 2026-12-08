<script setup lang="ts">
  import type { BorderSurveillanceLayersProps } from '~/types/defense-border';
  import { useBorderSurveillanceLayers } from '~/composables/use-border-surveillance-layers';

  const props = defineProps<BorderSurveillanceLayersProps>();

  useBorderSurveillanceLayers(props);
</script>

<template>
  <slot></slot>
</template>

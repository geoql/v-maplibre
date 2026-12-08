<script setup lang="ts">
  import type { ConvoyLayersProps } from '~/types/defense-convoy';
  import { useConvoyLayers } from '~/composables/use-convoy-layers';

  const props = defineProps<ConvoyLayersProps>();

  useConvoyLayers(props);
</script>

<template>
  <slot></slot>
</template>

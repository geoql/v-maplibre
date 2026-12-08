<script setup lang="ts">
  import type { SarLayersEmits, SarLayersProps } from '~/types/defense-sar';
  import { useSarLayers } from '~/composables/use-sar-layers';

  const props = defineProps<SarLayersProps>();

  const emit = defineEmits<SarLayersEmits>();

  useSarLayers(props, emit);
</script>

<template>
  <slot></slot>
</template>

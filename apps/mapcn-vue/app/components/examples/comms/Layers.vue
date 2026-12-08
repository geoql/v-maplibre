<script setup lang="ts">
  import type { CommsLayersProps } from '~/types/defense-comms';
  import { useCommsLayers } from '~/composables/use-comms-layers';

  const props = defineProps<CommsLayersProps>();

  useCommsLayers(props);
</script>

<template>
  <slot />
</template>

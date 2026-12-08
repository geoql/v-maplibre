<script setup lang="ts">
  import type { MaritimeLayersProps } from '~/types/defense-maritime';
  import { useMaritimeLayers } from '~/composables/use-maritime-layers';

  const props = defineProps<MaritimeLayersProps>();

  useMaritimeLayers(props);
</script>

<template>
  <slot />
</template>

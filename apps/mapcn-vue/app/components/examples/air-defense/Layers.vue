<script setup lang="ts">
  import type { AirDefenseLayersProps } from '~/types/defense-air-defense';

  const props = defineProps<AirDefenseLayersProps>();

  useAirDefenseLayers(() => props);
</script>

<template>
  <slot />
</template>

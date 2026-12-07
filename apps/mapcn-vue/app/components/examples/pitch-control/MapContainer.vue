<script setup lang="ts">
  import {
    VControlNavigation,
    VControlScale,
    VMap,
    VSky,
  } from '@geoql/v-maplibre';
  import type {
    PitchControlMapContainerEmits,
    PitchControlMapContainerProps,
  } from '~/types/pitch-control';

  defineProps<PitchControlMapContainerProps>();
  const emit = defineEmits<PitchControlMapContainerEmits>();
</script>

<template>
  <VMap
    :key="mapKey"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
    <VSky :sky="sky" />
  </VMap>
</template>

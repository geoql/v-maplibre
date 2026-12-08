<script setup lang="ts">
  import type { RouteStopMarkerProps } from '~/types/route';
  import { wrapMarkerRef } from '~/composables/use-route-utils';

  defineProps<RouteStopMarkerProps>();
</script>

<template>
  <div
    :ref="wrapMarkerRef(setRef)"
    class="relative cursor-grab active:cursor-grabbing"
  >
    <div
      class="absolute -top-1 -right-1 z-10 flex size-4 items-center justify-center rounded-full bg-primary text-2xs font-bold text-white shadow-sm"
    >
      {{ index + 1 }}
    </div>
    <div :class="markerClass(stop)">
      <Icon :name="stop.icon" class="size-5 text-white" />
    </div>
  </div>
</template>

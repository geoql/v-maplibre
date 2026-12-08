<script setup lang="ts">
  import type { RouteTruckMarkerProps } from '~/types/route';
  import { wrapMarkerRef, formatDuration } from '~/composables/use-route-utils';

  defineProps<RouteTruckMarkerProps>();
</script>

<template>
  <div :ref="wrapMarkerRef(setRef)" class="relative">
    <div
      v-if="routeInfo"
      class="absolute -top-9 left-1/2 -translate-x-1/2 rounded-sm bg-foreground/90 px-2 py-1 text-xs font-medium whitespace-nowrap text-background shadow-lg"
    >
      <span class="text-success">{{ formatDuration(routeInfo.duration) }}</span>
      away
    </div>
    <div
      class="flex size-10 items-center justify-center rounded-full border-2 border-white bg-primary shadow-lg"
    >
      <Icon name="lucide:truck" class="size-5 text-white" />
    </div>
  </div>
</template>

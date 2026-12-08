<script setup lang="ts">
  import type { RouteEndpointPinProps } from '~/types/route';
  import { wrapMarkerRef } from '~/composables/use-route-utils';

  defineProps<RouteEndpointPinProps>();
</script>

<template>
  <div :ref="wrapMarkerRef(setRef)" class="relative">
    <div
      class="absolute -top-7 left-1/2 -translate-x-1/2 rounded-sm bg-foreground/80 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-background"
    >
      {{ label }}
    </div>
    <div :class="circleClass">
      <Icon :name="icon" class="size-4 text-white" />
    </div>
  </div>
</template>

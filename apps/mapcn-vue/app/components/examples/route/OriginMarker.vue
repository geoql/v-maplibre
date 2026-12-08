<script setup lang="ts">
  import type { RouteEndpointMarkerProps } from '~/types/route';
  import { wrapMarkerRef } from '~/composables/use-route-utils';

  defineProps<RouteEndpointMarkerProps>();
</script>

<template>
  <div
    :ref="wrapMarkerRef(setRef)"
    class="flex size-6 items-center justify-center rounded-full border-2 border-white bg-destructive shadow-lg"
  >
    <div class="size-2 rounded-full bg-white"></div>
  </div>
</template>

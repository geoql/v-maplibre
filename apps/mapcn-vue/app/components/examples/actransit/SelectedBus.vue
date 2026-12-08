<script setup lang="ts">
  import type { ActransitSelectedBusProps } from '~/types/actransit';

  defineProps<ActransitSelectedBusProps>();
</script>

<template>
  <div class="rounded-md border bg-muted/50 p-2">
    <p class="text-xs font-medium">Selected Bus</p>
    <p class="text-sm"><strong>Route:</strong> {{ bus.routeId }}</p>
    <p class="text-sm"><strong>Trip:</strong> {{ bus.tripId }}</p>
    <p class="text-sm">
      <strong>Speed:</strong> {{ Math.round(bus.speed) }} mph
    </p>
    <p v-if="averageSpeed" class="text-sm">
      <strong>Avg:</strong>
      {{ averageSpeed }} mph
    </p>
  </div>
</template>

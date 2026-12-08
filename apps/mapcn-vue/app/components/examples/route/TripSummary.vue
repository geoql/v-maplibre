<script setup lang="ts">
  import type { RouteTripSummaryProps } from '~/types/route';
  import {
    formatDuration,
    formatDistanceKm,
  } from '~/composables/use-route-utils';

  defineProps<RouteTripSummaryProps>();
</script>

<template>
  <div class="p-4">
    <div class="mb-3 flex items-center justify-between">
      <span
        class="text-xs font-medium tracking-wider text-muted-foreground uppercase"
        >Trip Summary</span
      >
      <span
        v-if="optimized"
        class="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success dark:text-success"
      >
        Optimized
      </span>
    </div>

    <div
      v-if="loading"
      class="flex items-center gap-2 py-4 text-muted-foreground"
    >
      <Icon name="lucide:loader-2" class="size-4 animate-spin" />
      <span>Optimizing route...</span>
    </div>

    <template v-else-if="totalDuration > 0">
      <div class="mb-1 flex items-baseline gap-2">
        <span class="text-2xl font-bold">{{
          formatDuration(totalDuration)
        }}</span>
        <span class="text-muted-foreground">total</span>
      </div>
      <div class="flex items-center gap-4 text-sm text-muted-foreground">
        <span class="flex items-center gap-1">
          <Icon name="lucide:route" class="size-3.5" />
          {{ formatDistanceKm(totalDistance) }}
        </span>
        <span class="flex items-center gap-1">
          <Icon name="lucide:map-pin" class="size-3.5" />
          {{ stopCount }} stops
        </span>
      </div>
    </template>
  </div>
</template>

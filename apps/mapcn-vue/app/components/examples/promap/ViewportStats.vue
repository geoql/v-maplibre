<script setup lang="ts">
  import type { PromapViewportStatsProps } from '~/types/promap';
  import { formatPrice, formatChange } from '~/composables/use-promap-data';

  defineProps<PromapViewportStatsProps>();
</script>

<template>
  <div class="border-t border-border/50 pt-3">
    <p
      class="mb-2 text-2xs font-semibold uppercase tracking-wider text-muted-foreground"
    >
      Viewport Stats
    </p>
    <div class="grid grid-cols-2 gap-2">
      <div class="rounded-md bg-muted/40 px-2.5 py-1.5">
        <p class="text-2xs text-muted-foreground">ZIP Codes</p>
        <p class="text-sm font-semibold">
          {{ stats.count.toLocaleString() }}
        </p>
      </div>
      <div
        class="rounded-md bg-primary/10 px-2.5 py-1.5 ring-1 ring-primary/20"
      >
        <p class="text-2xs text-muted-foreground">Median Price</p>
        <p class="text-sm font-semibold text-primary">
          {{ formatPrice(stats.medianPrice) }}
        </p>
      </div>
      <div class="rounded-md bg-muted/40 px-2.5 py-1.5">
        <p class="text-2xs text-muted-foreground">Avg Change</p>
        <p class="text-sm font-semibold">
          {{ formatChange(stats.avgChange) }}
        </p>
      </div>
      <div class="rounded-md bg-muted/40 px-2.5 py-1.5">
        <p class="text-2xs text-muted-foreground">Price Range</p>
        <p class="text-sm font-semibold">
          {{ formatPrice(stats.minPrice) }}–{{ formatPrice(stats.maxPrice) }}
        </p>
      </div>
    </div>
  </div>
</template>

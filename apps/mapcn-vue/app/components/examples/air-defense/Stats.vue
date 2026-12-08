<script setup lang="ts">
  import type { AirDefenseStatsProps } from '~/types/defense-air-defense';

  defineProps<AirDefenseStatsProps>();
</script>

<template>
  <div class="space-y-1.5 rounded-lg border border-border bg-muted/50 p-3">
    <h3
      class="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
    >
      Stats
    </h3>
    <div class="grid grid-cols-2 gap-2 text-xs">
      <div>
        <span class="text-muted-foreground">Sites</span>
        <p class="font-mono font-bold">{{ stats.totalSites }}</p>
      </div>
      <div>
        <span class="text-muted-foreground">Active Tiers</span>
        <p class="font-mono font-bold">{{ stats.activeTiers }}</p>
      </div>
      <div>
        <span class="text-muted-foreground">Coverage</span>
        <p class="font-mono font-bold">
          <!-- Locale is pinned: the server renders with en-IN ("4,24,900")
               while the browser uses en-US ("424,900"), which breaks
               hydration for any value >= 100,000. -->
          {{ stats.coverageAreaKm2.toLocaleString('en-US') }} km²
        </p>
      </div>
      <div>
        <span class="text-muted-foreground">Gaps</span>
        <p class="font-mono font-bold">{{ stats.gapCount }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { ChokepointsStatsGridProps } from '~/types/maritime-chokepoints';

  defineProps<ChokepointsStatsGridProps>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Statistics</h3>
    <div class="grid grid-cols-2 gap-2">
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.totalVessels }}
        </div>
        <div class="text-2xs text-muted-foreground">Vessels</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.densityPeak }}
        </div>
        <div class="text-2xs text-muted-foreground">Density Peak</div>
      </div>
      <div
        class="rounded-lg border p-2 text-center"
        :class="
          stats.stsEvents > 0
            ? 'border-warning/50 bg-warning/10'
            : 'border-border bg-muted/50'
        "
      >
        <div
          class="text-lg font-bold tabular-nums"
          :class="stats.stsEvents > 0 ? 'text-warning' : ''"
        >
          {{ stats.stsEvents }}
        </div>
        <div class="text-2xs text-muted-foreground">STS Events</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums leading-tight">
          {{ stats.activeChokepoint.split(' ')[0] }}
        </div>
        <div class="text-2xs text-muted-foreground">Zone</div>
      </div>
    </div>
  </div>
</template>

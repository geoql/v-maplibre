<script setup lang="ts">
  import type { DriftStatsCardProps } from '~/types/maritime-drift';

  defineProps<DriftStatsCardProps>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Statistics</h3>
    <div class="grid grid-cols-2 gap-2">
      <div
        class="rounded-lg border border-primary/40 bg-primary/5 p-2 text-center"
      >
        <div class="text-lg font-bold tabular-nums text-primary">
          {{ stats.particleCount }}
        </div>
        <div class="text-2xs text-muted-foreground">Particles</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.searchAreaKm2.toLocaleString() }}
        </div>
        <div class="text-2xs text-muted-foreground">Area (km²)</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.driftDistanceKm }}
        </div>
        <div class="text-2xs text-muted-foreground">Drift (km)</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.elapsedHours }}h
        </div>
        <div class="text-2xs text-muted-foreground">Elapsed</div>
      </div>
    </div>
  </div>
</template>

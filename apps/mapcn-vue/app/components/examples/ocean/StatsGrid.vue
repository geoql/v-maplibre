<script setup lang="ts">
  import type { OceanStatsGridProps } from '~/types/maritime-ocean';

  defineProps<OceanStatsGridProps>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Statistics</h3>
    <div class="grid grid-cols-2 gap-2">
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">{{ stats.minSst }}°</div>
        <div class="text-2xs text-muted-foreground">Min SST</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">{{ stats.maxSst }}°</div>
        <div class="text-2xs text-muted-foreground">Max SST</div>
      </div>
      <div
        class="rounded-lg border border-primary/40 bg-primary/5 p-2 text-center"
      >
        <div class="text-lg font-bold tabular-nums text-primary">
          {{ stats.meanCurrent }}
        </div>
        <div class="text-2xs text-muted-foreground">Mean m/s</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.gridCells.toLocaleString() }}
        </div>
        <div class="text-2xs text-muted-foreground">Grid Cells</div>
      </div>
    </div>
  </div>
</template>

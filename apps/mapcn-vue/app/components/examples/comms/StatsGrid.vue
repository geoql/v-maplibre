<script setup lang="ts">
  import type { CommsStatsGridProps } from '~/types/defense-comms';

  defineProps<CommsStatsGridProps>();
</script>

<template>
  <div class="rounded-lg border border-border bg-card p-3">
    <h3 class="mb-2 text-sm font-semibold">Network Stats</h3>
    <div class="grid grid-cols-2 gap-2 text-xs">
      <div class="rounded bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold text-foreground">
          {{ stats.totalNodes }}
        </div>
        <div class="text-muted-foreground">Nodes</div>
      </div>
      <div class="rounded bg-success/10 p-2 text-center ring-1 ring-success/20">
        <div class="text-lg font-bold text-success">
          {{ stats.activeLinks }}
        </div>
        <div class="text-muted-foreground">Active Links</div>
      </div>
      <div class="rounded bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold text-primary">{{ stats.avgSignal }}%</div>
        <div class="text-muted-foreground">Avg Signal</div>
      </div>
      <div class="rounded bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold text-destructive">
          {{ stats.downLinks }}
        </div>
        <div class="text-muted-foreground">Down Links</div>
      </div>
    </div>
  </div>
</template>

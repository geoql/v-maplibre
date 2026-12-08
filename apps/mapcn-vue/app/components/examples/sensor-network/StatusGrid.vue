<script setup lang="ts">
  import type { SensorNetworkStatusGridProps } from '~/types/defense-sensor';

  defineProps<SensorNetworkStatusGridProps>();
</script>

<template>
  <div class="rounded-lg border border-border bg-card p-3">
    <h3 class="mb-2 text-sm font-semibold">Network Status</h3>
    <div class="grid grid-cols-2 gap-2 text-xs">
      <div class="rounded bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold text-foreground">
          {{ stats.totalSensors }}
        </div>
        <div class="text-muted-foreground">Total</div>
      </div>
      <div class="rounded bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold text-success">
          {{ stats.activeSensors }}
        </div>
        <div class="text-muted-foreground">Active</div>
      </div>
      <div class="rounded bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold text-warning">
          {{ stats.alertCount }}
        </div>
        <div class="text-muted-foreground">Threats</div>
      </div>
      <div class="rounded bg-primary/10 p-2 text-center ring-1 ring-primary/20">
        <div class="text-lg font-bold text-primary">
          {{ stats.coveragePercent }}%
        </div>
        <div class="text-muted-foreground">Coverage</div>
      </div>
    </div>
  </div>
</template>

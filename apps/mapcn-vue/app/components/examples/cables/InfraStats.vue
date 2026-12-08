<script setup lang="ts">
  import type { CablesInfraStatsProps } from '~/types/maritime-cables';

  defineProps<CablesInfraStatsProps>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Infrastructure</h3>
    <div class="grid grid-cols-2 gap-2">
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.totalCables }}
        </div>
        <div class="text-2xs text-muted-foreground">Cables</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.totalLandingPoints }}
        </div>
        <div class="text-2xs text-muted-foreground">Landing Pts</div>
      </div>
      <div
        class="rounded-lg border p-2 text-center"
        :class="
          stats.highRiskSegments > 0
            ? 'border-destructive/50 bg-destructive/10'
            : 'border-border bg-muted/50'
        "
      >
        <div
          class="text-lg font-bold tabular-nums"
          :class="stats.highRiskSegments > 0 ? 'text-destructive' : ''"
        >
          {{ stats.highRiskSegments }}
        </div>
        <div class="text-2xs text-muted-foreground">High-Risk Seg.</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.totalCapacityTbps }}
        </div>
        <div class="text-2xs text-muted-foreground">Total Tbps</div>
      </div>
    </div>
  </div>
</template>

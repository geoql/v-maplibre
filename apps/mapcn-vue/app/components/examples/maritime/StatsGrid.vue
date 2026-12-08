<script setup lang="ts">
  import type { MaritimeStatsGridProps } from '~/types/defense-maritime';

  defineProps<MaritimeStatsGridProps>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Situation</h3>
    <div class="grid grid-cols-2 gap-2">
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.totalShips }}
        </div>
        <div class="text-2xs text-muted-foreground">Tracked</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">{{ stats.inEez }}</div>
        <div class="text-2xs text-muted-foreground">In EEZ</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.radarCoverage }}%
        </div>
        <div class="text-2xs text-muted-foreground">Radar Cov.</div>
      </div>
      <div
        class="rounded-lg border p-2 text-center"
        :class="
          stats.suspicious > 0
            ? 'border-destructive/50 bg-destructive/10'
            : 'border-border bg-muted/50'
        "
      >
        <div
          class="text-lg font-bold tabular-nums"
          :class="stats.suspicious > 0 ? 'text-destructive' : ''"
        >
          {{ stats.suspicious }}
        </div>
        <div class="text-2xs text-muted-foreground">Suspicious</div>
      </div>
    </div>
  </div>
</template>

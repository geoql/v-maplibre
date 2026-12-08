<script setup lang="ts">
  import type { AisGlobeStatsGridProps } from '~/types/maritime-ais';

  defineProps<AisGlobeStatsGridProps>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Situation</h3>
    <div class="grid grid-cols-2 gap-2">
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">
          {{ stats.totalTracked }}
        </div>
        <div class="text-2xs text-muted-foreground">Tracked</div>
      </div>
      <div
        class="rounded-lg border p-2 text-center"
        :class="
          stats.darkVessels > 0
            ? 'border-destructive/50 bg-destructive/10'
            : 'border-border bg-muted/50'
        "
      >
        <div
          class="text-lg font-bold tabular-nums"
          :class="stats.darkVessels > 0 ? 'text-destructive' : ''"
        >
          {{ stats.darkVessels }}
        </div>
        <div class="text-2xs text-muted-foreground">Dark Fleet</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">{{ stats.naval }}</div>
        <div class="text-2xs text-muted-foreground">Naval</div>
      </div>
      <div class="rounded-lg border border-border bg-muted/50 p-2 text-center">
        <div class="text-lg font-bold tabular-nums">{{ stats.avgSpeed }}kn</div>
        <div class="text-2xs text-muted-foreground">Avg Speed</div>
      </div>
    </div>
  </div>
</template>

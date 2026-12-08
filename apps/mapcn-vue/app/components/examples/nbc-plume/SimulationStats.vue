<script setup lang="ts">
  import type { NbcSimulationStatsProps } from '~/types/defense-nbc';

  const props = defineProps<NbcSimulationStatsProps>();

  const elapsedDisplay = computed(() => {
    const s = props.stats.elapsedSeconds;
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  });

  const progressPercent = computed(() => Math.round(props.expansion * 100));
</script>

<template>
  <div v-if="hasSource" class="space-y-2">
    <h3 class="text-sm font-semibold">Simulation</h3>
    <div class="space-y-1.5 rounded-lg border border-border bg-muted/50 p-3">
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Elapsed</span>
        <span class="font-mono font-bold">{{ elapsedDisplay }}</span>
      </div>
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Expansion</span>
        <span class="font-mono font-bold">{{ progressPercent }}%</span>
      </div>
      <div class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          class="h-full rounded-full bg-destructive transition-all"
          :style="{ width: `${progressPercent}%` }"
        ></div>
      </div>
      <div class="flex items-center justify-between text-xs">
        <span class="text-muted-foreground">Affected Area</span>
        <span class="font-mono font-bold">
          {{ stats.affectedAreaKm2 }} km²
        </span>
      </div>
    </div>
  </div>
</template>

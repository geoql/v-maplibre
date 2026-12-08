<script setup lang="ts">
  import type { DriftLegendProps } from '~/types/maritime-drift';

  defineProps<DriftLegendProps>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Legend</h3>
    <div class="space-y-1.5 text-xs text-muted-foreground">
      <div class="flex items-center gap-2">
        <span
          class="size-2.5 rounded-full bg-success ring-2 ring-foreground/70"
        ></span>
        <span>Last known position (datum)</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="h-0.5 w-4 rounded-full bg-primary"></span>
        <span>Ocean current vector</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="h-0.5 w-4 rounded-full bg-foreground"></span>
        <span>Wind drift vector</span>
      </div>
      <div class="flex items-center gap-2">
        <span
          class="size-2.5 rounded-full"
          :class="mode === 'sar' ? 'bg-warning' : 'bg-muted-foreground'"
        ></span>
        <span>{{
          mode === 'sar' ? 'Survivor particles' : 'Oil particles'
        }}</span>
      </div>
    </div>
  </div>
</template>

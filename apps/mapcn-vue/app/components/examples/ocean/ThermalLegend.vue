<script setup lang="ts">
  import type { OceanThermalLegendProps } from '~/types/maritime-ocean';
  import { THERMAL_RAMP } from '~/composables/use-maritime-ocean';

  defineProps<OceanThermalLegendProps>();

  // Thermal legend stops
  const thermalStops = THERMAL_RAMP.map((c, i) => ({
    color: `rgb(${c[0]},${c[1]},${c[2]})`,
    label: `${22 + i * (10 / (THERMAL_RAMP.length - 1))}°C`,
  }));
</script>

<template>
  <div v-if="showSst" class="space-y-2">
    <h3 class="text-sm font-semibold">SST Scale</h3>
    <div class="space-y-1">
      <div
        class="h-2 w-full rounded-sm"
        :style="{
          background: `linear-gradient(to right, ${thermalStops.map((s) => s.color).join(', ')})`,
        }"
      ></div>
      <div
        class="flex justify-between font-mono text-2xs text-muted-foreground"
      >
        <span>22°C</span>
        <span>27°C</span>
        <span>32°C</span>
      </div>
    </div>
  </div>
</template>

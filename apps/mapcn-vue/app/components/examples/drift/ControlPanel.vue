<script setup lang="ts">
  import type {
    DriftControlPanelEmits,
    DriftControlPanelProps,
  } from '~/types/maritime-drift';

  defineProps<DriftControlPanelProps>();

  const emit = defineEmits<DriftControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesDriftScenarioToggle
      :mode="mode"
      @update:mode="emit('update:mode', $event)"
    />

    <ExamplesDriftPanelSlider
      id="pc"
      label="Particles"
      :model-value="particleCount"
      :min="100"
      :max="1500"
      :step="50"
      :ariaLabel="'Particle count'"
      @update="emit('update:particleCount', $event)"
    />

    <ExamplesDriftPanelSlider
      id="dur"
      label="Duration (h)"
      :model-value="durationHours"
      :min="1"
      :max="72"
      :step="1"
      :ariaLabel="'Drift duration'"
      suffix="h"
      @update="emit('update:durationHours', $event)"
    />

    <ExamplesDriftPanelSlider
      id="cs"
      label="Current (kn)"
      :model-value="currentSpeedKn"
      :min="0"
      :max="5"
      :step="0.1"
      :decimals="1"
      :ariaLabel="'Current speed'"
      @update="emit('update:currentSpeedKn', $event)"
    />

    <ExamplesDriftBearingRow
      id="cb"
      label="Current dir."
      :value="currentBearingDeg"
      active-class="bg-primary/15 text-primary border border-primary/40"
      @update="emit('update:currentBearingDeg', $event)"
    />

    <ExamplesDriftPanelSlider
      id="ws"
      label="Wind (kn)"
      :model-value="windSpeedKn"
      :min="0"
      :max="30"
      :step="1"
      :ariaLabel="'Wind speed'"
      @update="emit('update:windSpeedKn', $event)"
    />

    <ExamplesDriftBearingRow
      id="wb"
      label="Wind dir."
      :value="windBearingDeg"
      active-class="bg-foreground/15 text-foreground border border-foreground/40"
      @update="emit('update:windBearingDeg', $event)"
    />

    <ExamplesDriftPlaybackControls
      :is-playing="isPlaying"
      :show-heatmap="showHeatmap"
      @reset="emit('reset')"
      @play="emit('play')"
      @pause="emit('pause')"
      @update:show-heatmap="emit('update:showHeatmap', $event)"
    />

    <ExamplesDriftLegend :mode="mode" />

    <ExamplesDriftStatsCard :stats="stats" />
  </div>
</template>

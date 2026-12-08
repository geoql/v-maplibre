<script setup lang="ts">
  import type {
    OceanControlPanelEmits,
    OceanControlPanelProps,
  } from '~/types/maritime-ocean';

  defineProps<OceanControlPanelProps>();

  const emit = defineEmits<OceanControlPanelEmits>();
</script>

<template>
  <div class="space-y-4 p-4">
    <!-- Layer Toggles -->
    <ExamplesOceanLayerToggles
      :show-sst="showSst"
      :show-currents="showCurrents"
      @update:show-sst="emit('update:showSst', $event)"
      @update:show-currents="emit('update:showCurrents', $event)"
    />

    <ExamplesOceanOpacityControls
      :show-sst="showSst"
      :show-currents="showCurrents"
      :sst-opacity="sstOpacity"
      :current-density="currentDensity"
      @update:sst-opacity="emit('update:sstOpacity', $event)"
      @update:current-density="emit('update:currentDensity', $event)"
    />

    <!-- Playback -->
    <ExamplesOceanPlaybackControls
      :is-playing="isPlaying"
      :current-speed="currentSpeed"
      @play="emit('play')"
      @pause="emit('pause')"
      @reset="emit('reset')"
      @update:current-speed="emit('update:currentSpeed', $event)"
    />

    <ExamplesOceanStatsGrid :stats="stats" />

    <ExamplesOceanThermalLegend :show-sst="showSst" />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Oceanographic Situation:</strong> Arabian Sea / Indian Ocean
        sea-surface temperature and surface current simulation with procedural
        mesoscale eddies and monsoon-driven circulation.
      </p>
    </div>
  </div>
</template>

<style scoped>
  /* Surface-currents legend swatch — exact data-viz cyan, kept as a scoped
   * CSS variable so the color stays out of the semantic token system while
   * still avoiding a raw hex in the template class list. */
  .space-y-4 {
    --color-current-swatch: #00c8ff;
  }
</style>

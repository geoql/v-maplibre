<script setup lang="ts">
  import { Slider } from '#shell/components/ui/slider';
  import type { FloodTimeChartEmits, FloodTimeChartProps } from '~/types/flood';

  defineProps<FloodTimeChartProps>();
  const emit = defineEmits<FloodTimeChartEmits>();
</script>

<template>
  <!-- SVG bar chart -->
  <svg
    v-if="yearCounts.length > 0"
    class="pointer-events-none h-10 w-full"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
  >
    <rect
      v-for="bar in bars"
      :key="bar.year"
      :x="bar.x"
      :y="bar.y"
      :width="bar.width"
      :height="bar.height"
      :class="bar.selected ? 'fill-primary/40' : 'fill-muted-foreground/20'"
    />
  </svg>
  <div v-else class="h-10"></div>

  <!-- Slider positioned over chart -->
  <div class="absolute inset-x-0 top-1/2 -translate-y-1/2">
    <Slider
      :model-value="modelValue"
      :min="min"
      :max="max"
      :step="1"
      :min-steps-between-thumbs="minSpan"
      class="flood-slider"
      @update:model-value="emit('slide', $event)"
    />
  </div>
</template>

<style scoped>
  .flood-slider :deep([data-slot='slider-track']) {
    background: transparent !important;
    height: 6px;
    cursor: crosshair;
  }

  .flood-slider :deep([data-slot='slider-range']) {
    background: transparent !important;
    cursor: grab;
  }

  .flood-slider :deep([data-slot='slider-range']):active {
    cursor: grabbing;
  }

  .flood-slider :deep([data-slot='slider-thumb']) {
    width: 8px !important;
    height: 28px !important;
    border-radius: 4px !important;
    border: 2px solid var(--color-primary) !important;
    background: var(--color-background) !important;
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.15);
    cursor: ew-resize;
  }

  .flood-slider :deep([data-slot='slider-thumb']:hover) {
    background: var(--color-primary) !important;
    box-shadow: 0 0 0 3px
      color-mix(in oklch, var(--color-primary) 25%, transparent);
  }
</style>

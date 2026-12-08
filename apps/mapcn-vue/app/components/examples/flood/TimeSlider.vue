<script setup lang="ts">
  import type {
    FloodTimeSliderEmits,
    FloodTimeSliderProps,
  } from '~/types/flood';

  const props = defineProps<FloodTimeSliderProps>();

  const emit = defineEmits<FloodTimeSliderEmits>();

  const {
    sliderRef,
    isPlaying,
    playbackSpeed,
    speedOptions,
    minSpan,
    rangeLabel,
    isFiltered,
    playbackProgress,
    bars,
    handleSliderUpdate,
    togglePlay,
    resetPlayback,
    setSpeed,
  } = useFloodTimeSlider(props, emit);
</script>

<template>
  <div
    class="rounded-lg border border-border bg-card/90 px-4 py-3 backdrop-blur-sm"
  >
    <ExamplesFloodTimeHeader
      :range-label="rangeLabel"
      :loading="loading"
      :is-playing="isPlaying"
      :playback-progress="playbackProgress"
      :is-filtered="isFiltered"
    />

    <!-- Bar chart + Slider overlay -->
    <div ref="sliderRef" class="relative">
      <ExamplesFloodTimeChart
        :bars="bars"
        :year-counts="yearCounts"
        :model-value="modelValue"
        :min="min"
        :max="max"
        :min-span="minSpan"
        @slide="handleSliderUpdate"
      />
    </div>

    <!-- Playback controls -->
    <ExamplesFloodPlaybackControls
      :is-playing="isPlaying"
      :speed="playbackSpeed"
      :speed-options="speedOptions"
      :min="min"
      :max="max"
      @toggle-play="togglePlay"
      @reset="resetPlayback"
      @set-speed="setSpeed"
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

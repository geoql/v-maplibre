<script setup lang="ts">
  import type {
    PitchControlControlsPanelEmits,
    PitchControlControlsPanelProps,
  } from '~/types/pitch-control';

  defineProps<PitchControlControlsPanelProps>();
  const emit = defineEmits<PitchControlControlsPanelEmits>();

  function handlePitch(value: number[] | undefined): void {
    emit('pitchChange', value);
  }

  function handleBearing(value: number[] | undefined): void {
    emit('bearingChange', value);
  }

  function handleZoom(value: number[] | undefined): void {
    emit('zoomChange', value);
  }
</script>

<template>
  <!-- Controls Panel -->
  <div class="mt-4 bg-card p-4">
    <ExamplesPitchControlPresetButtons
      @reset="emit('reset')"
      @view3d="emit('view3d')"
      @birds-eye="emit('birdsEye')"
    />

    <!-- Pitch slider -->
    <div class="mb-4">
      <div class="mb-2 flex items-center justify-between">
        <label class="text-sm font-medium">Pitch (Tilt)</label>
        <span class="text-sm text-muted-foreground">{{ pitch }}°</span>
      </div>
      <Slider
        :model-value="[pitch]"
        :min="0"
        :max="85"
        :step="1"
        @update:model-value="handlePitch"
      />
      <div class="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>0° (Flat)</span>
        <span>85° (Max)</span>
      </div>
    </div>

    <!-- Bearing slider -->
    <div class="mb-4">
      <div class="mb-2 flex items-center justify-between">
        <label class="text-sm font-medium">Bearing (Rotation)</label>
        <span class="text-sm text-muted-foreground">{{ bearing }}°</span>
      </div>
      <Slider
        :model-value="[bearing]"
        :min="-180"
        :max="180"
        :step="1"
        @update:model-value="handleBearing"
      />
      <div class="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>-180° (South)</span>
        <span>0° (North)</span>
        <span>180° (South)</span>
      </div>
    </div>

    <!-- Zoom slider -->
    <div>
      <div class="mb-2 flex items-center justify-between">
        <label class="text-sm font-medium">Zoom</label>
        <span class="text-sm text-muted-foreground">{{ zoom }}</span>
      </div>
      <Slider
        :model-value="[zoom]"
        :min="10"
        :max="20"
        :step="0.1"
        @update:model-value="handleZoom"
      />
      <div class="mt-1 flex justify-between text-xs text-muted-foreground">
        <span>10 (Far)</span>
        <span>20 (Close)</span>
      </div>
    </div>
  </div>
</template>

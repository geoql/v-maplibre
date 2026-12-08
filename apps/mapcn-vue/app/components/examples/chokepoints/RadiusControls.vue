<script setup lang="ts">
  import type {
    ChokepointsRadiusControlsEmits,
    ChokepointsRadiusControlsProps,
  } from '~/types/maritime-chokepoints';

  const props = defineProps<ChokepointsRadiusControlsProps>();

  const emit = defineEmits<ChokepointsRadiusControlsEmits>();

  function handleHexagonRadius(value: number[] | undefined): void {
    emit('setHexagonRadius', value?.[0] ?? props.hexagonRadius);
  }

  function handleElevationScale(value: number[] | undefined): void {
    emit('setElevationScale', value?.[0] ?? props.elevationScale);
  }
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold">Hex Radius</h3>
      <span class="font-mono text-xs tabular-nums text-muted-foreground">
        {{ hexagonRadius }}m
      </span>
    </div>
    <Slider
      :model-value="[hexagonRadius]"
      :min="500"
      :max="6000"
      :step="250"
      class="w-full"
      @update:model-value="handleHexagonRadius"
    />
  </div>

  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <h3 class="text-sm font-semibold">Elevation</h3>
      <span class="font-mono text-xs tabular-nums text-muted-foreground">
        {{ elevationScale }}
      </span>
    </div>
    <Slider
      :model-value="[elevationScale]"
      :min="10"
      :max="300"
      :step="10"
      class="w-full"
      @update:model-value="handleElevationScale"
    />
  </div>
</template>

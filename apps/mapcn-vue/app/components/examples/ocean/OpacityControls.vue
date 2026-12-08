<script setup lang="ts">
  import type {
    OceanOpacityControlsEmits,
    OceanOpacityControlsProps,
  } from '~/types/maritime-ocean';
  import { Slider } from '#shell/components/ui/slider';
  import { Label } from '#shell/components/ui/label';

  defineProps<OceanOpacityControlsProps>();

  const emit = defineEmits<OceanOpacityControlsEmits>();

  /** Forward the first thumb value of a slider update, if present. */
  function onFirst(value: number[] | undefined, apply: (n: number) => void) {
    const first = value?.[0];
    if (first !== undefined) apply(first);
  }
</script>

<template>
  <div v-if="showSst" class="space-y-2">
    <div class="flex items-center justify-between">
      <Label class="text-xs font-medium">SST Opacity</Label>
      <span class="font-mono text-xs tabular-nums text-muted-foreground">
        {{ Math.round(sstOpacity * 100) }}%
      </span>
    </div>
    <Slider
      :model-value="[sstOpacity]"
      :min="0"
      :max="1"
      :step="0.05"
      class="w-full"
      @update:model-value="onFirst($event, (n) => emit('update:sstOpacity', n))"
    />
  </div>

  <div v-if="showCurrents" class="space-y-2">
    <div class="flex items-center justify-between">
      <Label class="text-xs font-medium">Current Density</Label>
      <span class="font-mono text-xs tabular-nums text-muted-foreground">
        {{ Math.round(currentDensity * 100) }}%
      </span>
    </div>
    <Slider
      :model-value="[currentDensity]"
      :min="0.1"
      :max="1"
      :step="0.05"
      class="w-full"
      @update:model-value="
        onFirst($event, (n) => emit('update:currentDensity', n))
      "
    />
  </div>
</template>

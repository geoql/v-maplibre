<script setup lang="ts">
  import type {
    NycSnowRateSliderEmits,
    NycSnowRateSliderProps,
  } from '~/types/nyc-snow';
  import { Slider } from '#shell/components/ui/slider';

  defineProps<NycSnowRateSliderProps>();
  const emit = defineEmits<NycSnowRateSliderEmits>();

  function handleSliderUpdate(value: number[] | undefined): void {
    const first = value?.[0];
    if (first !== undefined) {
      emit('update:rate', first);
    }
  }
</script>

<template>
  <div>
    <label class="mb-1.5 block text-xs font-medium">
      Snowfall Rate: {{ label }}
    </label>
    <Slider
      :model-value="[rate]"
      :min="0"
      :max="4"
      :step="0.1"
      @update:model-value="handleSliderUpdate"
    />
    <div class="mt-1 flex justify-between text-2xs text-muted-foreground">
      <span>None</span>
      <span>Light</span>
      <span>Heavy</span>
      <span>Blizzard</span>
    </div>
  </div>
</template>

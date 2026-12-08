<script setup lang="ts">
  import type {
    DriftPanelSliderEmits,
    DriftPanelSliderProps,
  } from '~/types/maritime-drift';
  import { Label } from '#shell/components/ui/label';
  import { Slider } from '#shell/components/ui/slider';

  const props = withDefaults(defineProps<DriftPanelSliderProps>(), {
    decimals: 0,
    suffix: '',
  });

  const emit = defineEmits<DriftPanelSliderEmits>();

  const display = computed(
    () => `${props.modelValue.toFixed(props.decimals)}${props.suffix}`,
  );

  function onUpdate(value: number[] | undefined): void {
    const first = value?.[0];
    if (first !== undefined) emit('update', first);
  }
</script>

<template>
  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <Label class="text-xs" :for="id">{{ label }}</Label>
      <span class="font-mono text-xs tabular-nums text-muted-foreground">
        {{ display }}
      </span>
    </div>
    <Slider
      :id="id"
      :model-value="[modelValue]"
      :min="min"
      :max="max"
      :step="step"
      :aria-label="ariaLabel"
      @update:model-value="onUpdate"
    />
  </div>
</template>

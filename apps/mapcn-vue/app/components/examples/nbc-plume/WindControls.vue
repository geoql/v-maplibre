<script setup lang="ts">
  import type {
    NbcWindControlsEmits,
    NbcWindControlsProps,
  } from '~/types/defense-nbc';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<NbcWindControlsProps>();

  const emit = defineEmits<NbcWindControlsEmits>();

  const windDirValue = computed({
    get: () => [props.windDirection],
    set: (val: number[]) => emit('update:windDirection', val[0] ?? 225),
  });

  const windSpeedValue = computed({
    get: () => [props.windSpeed],
    set: (val: number[]) => emit('update:windSpeed', val[0] ?? 8),
  });

  const windCardinal = computed(() => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(props.windDirection / 45) % 8;
    return dirs[idx];
  });
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">
      Wind Direction: {{ windDirection }}° {{ windCardinal }}
    </h3>
    <Slider v-model="windDirValue" :min="0" :max="360" :step="1" />
    <div class="flex items-center justify-center">
      <div
        class="relative flex size-12 items-center justify-center rounded-full border border-border bg-muted/50"
      >
        <div class="absolute text-4xs text-muted-foreground -top-0.5">N</div>
        <div class="absolute text-4xs text-muted-foreground -bottom-0.5">S</div>
        <div class="absolute text-4xs text-muted-foreground -left-0.5">W</div>
        <div class="absolute text-4xs text-muted-foreground -right-0.5">E</div>
        <div
          class="size-5 text-destructive transition-transform"
          :style="{ transform: `rotate(${windDirection}deg)` }"
        >
          <Icon name="lucide:arrow-up" class="size-5" />
        </div>
      </div>
    </div>
  </div>

  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Wind Speed: {{ windSpeed }} m/s</h3>
    <Slider v-model="windSpeedValue" :min="1" :max="20" :step="1" />
  </div>
</template>

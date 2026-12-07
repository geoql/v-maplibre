<script setup lang="ts">
  import type {
    GeoarrowCountriesControlsEmits,
    GeoarrowCountriesControlsProps,
  } from '~/types/geoarrow';
  import { Button } from '#shell/components/ui/button';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<GeoarrowCountriesControlsProps>();

  const emit = defineEmits<GeoarrowCountriesControlsEmits>();

  const elevationMultiplier = computed(() => props.elevationScale[0] ?? 50000);
</script>

<template>
  <div class="mb-4">
    <label
      class="mb-1.5 block font-mono text-2xs uppercase tracking-caps text-muted-foreground"
    >
      Mode
    </label>
    <Button
      :variant="props.extruded ? 'default' : 'outline'"
      size="sm"
      class="w-full justify-center"
      @click="emit('update:extruded', !props.extruded)"
    >
      {{ props.extruded ? '3D extruded' : 'Flat polygons' }}
    </Button>
  </div>

  <div class="mb-4">
    <label
      class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
    >
      <span>Fill opacity</span>
      <span class="tabular-nums text-foreground">{{ props.opacity[0] }}</span>
    </label>
    <Slider
      :model-value="props.opacity"
      :min="40"
      :max="255"
      :step="5"
      class="w-full"
      @update:model-value="emit('update:opacity', $event)"
    />
  </div>

  <div v-show="props.extruded" class="mb-1">
    <label
      class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
    >
      <span>Elevation scale</span>
      <span class="tabular-nums text-foreground"
        >{{ Math.round(elevationMultiplier / 1000) }}k m</span
      >
    </label>
    <Slider
      :model-value="props.elevationScale"
      :min="0"
      :max="500000"
      :step="10000"
      class="w-full"
      @update:model-value="emit('update:elevationScale', $event)"
    />
  </div>
</template>

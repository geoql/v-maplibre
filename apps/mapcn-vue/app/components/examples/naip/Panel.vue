<script setup lang="ts">
  import type {
    NaipMosaicPanelEmits,
    NaipMosaicPanelProps,
  } from '~/types/naip-mosaic';
  import type { MosaicRenderMode } from '@geoql/v-maplibre/geotiff';
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '#shell/components/ui/select';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<NaipMosaicPanelProps>();

  const emit = defineEmits<NaipMosaicPanelEmits>();

  const renderModeOptions = [
    { value: 'trueColor', label: 'True Color' },
    { value: 'falseColor', label: 'False Color Infrared' },
    { value: 'ndvi', label: 'NDVI' },
  ];

  const renderModeModel = computed({
    get: () => props.renderMode,
    set: (value: MosaicRenderMode) => emit('update:renderMode', value),
  });

  function handleNdviRangeUpdate(value: number[] | undefined) {
    const [min, max] = value ?? [];
    if (min === undefined || max === undefined) return;
    emit('update:ndviRange', [min, max]);
  }

  function getRenderModeLabel(value: MosaicRenderMode) {
    return renderModeOptions.find((opt) => opt.value === value)?.label ?? value;
  }
</script>

<template>
  <MapPanel title="NAIP Mosaic">
    <ExamplesNaipDescription
      :loading="props.loading"
      :error="props.error"
      :item-count="props.itemCount"
    />

    <div>
      <label class="mb-1.5 block text-xs font-medium">Render Mode</label>
      <Select v-model="renderModeModel" :disabled="props.loading">
        <SelectTrigger class="w-full">
          <SelectValue :placeholder="getRenderModeLabel(props.renderMode)" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="opt in renderModeOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="props.showNdviSlider" class="mt-4">
      <label class="mb-1.5 block text-xs font-medium">NDVI Range</label>
      <Slider
        :model-value="props.ndviRange"
        :min="-1"
        :max="1"
        :step="0.01"
        :min-steps-between-thumbs="0.02"
        class="mt-2"
        @update:model-value="handleNdviRangeUpdate"
      />
      <div class="mt-1.5 flex justify-between text-2xs text-muted-foreground">
        <span>-1</span>
        <span
          >{{ props.ndviRange[0].toFixed(2) }} –
          {{ props.ndviRange[1].toFixed(2) }}</span
        >
        <span>+1</span>
      </div>
    </div>
  </MapPanel>
</template>

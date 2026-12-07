<script setup lang="ts">
  import type { AefShaderPanelProps } from '~/types/zarr';

  defineProps<AefShaderPanelProps>();

  const rBandIdx = defineModel<number>('rBandIdx', { required: true });
  const gBandIdx = defineModel<number>('gBandIdx', { required: true });
  const bBandIdx = defineModel<number>('bBandIdx', { required: true });
  const rescaleMin = defineModel<number>('rescaleMin', { required: true });
  const rescaleMax = defineModel<number>('rescaleMax', { required: true });
</script>

<template>
  <div class="mb-4 grid grid-cols-3 gap-2">
    <ExamplesAefMosaicBandField
      v-model="rBandIdx"
      id="aef-r"
      label="R"
      :min="0"
      :max="numBands - 1"
      boxed
    />
    <ExamplesAefMosaicBandField
      v-model="gBandIdx"
      id="aef-g"
      label="G"
      :min="0"
      :max="numBands - 1"
    />
    <ExamplesAefMosaicBandField
      v-model="bBandIdx"
      id="aef-b"
      label="B"
      :min="0"
      :max="numBands - 1"
    />
  </div>

  <div class="grid grid-cols-2 gap-2">
    <ExamplesAefMosaicRescaleField
      v-model="rescaleMin"
      id="aef-rmin"
      label="Rescale Min"
    />
    <ExamplesAefMosaicRescaleField
      v-model="rescaleMax"
      id="aef-rmax"
      label="Rescale Max"
    />
  </div>
</template>

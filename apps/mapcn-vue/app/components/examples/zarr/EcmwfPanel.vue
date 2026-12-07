<script setup lang="ts">
  import type { ZarrEcmwfPanelEmits, ZarrEcmwfPanelProps } from '~/types/zarr';

  const props = defineProps<ZarrEcmwfPanelProps>();

  const emit = defineEmits<ZarrEcmwfPanelEmits>();

  const initTimeIdxModel = computed({
    get: () => props.initTimeIdx,
    set: (value: number) => emit('update:initTimeIdx', value),
  });
</script>

<template>
  <MapPanel title="ECMWF GeoZarr" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      <span v-if="props.loading">Opening Zarr store…</span>
      <span v-else-if="props.error" class="text-destructive">{{
        props.error
      }}</span>
      <span v-else>
        Loaded
        <a
          href="https://dynamical.org"
          target="_blank"
          rel="noopener noreferrer"
          class="text-primary hover:underline"
          >ECMWF Open Data</a
        >
        via
        <a
          href="https://github.com/manzt/zarrita.js"
          target="_blank"
          rel="noopener noreferrer"
          class="font-mono text-primary hover:underline"
          >zarrita</a
        >. {{ props.initTimeCount }} forecast runs available.
      </span>
    </p>

    <p class="mb-3 text-xs text-muted-foreground">
      Rendered with
      <a
        href="https://github.com/developmentseed/deck.gl-raster"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >@developmentseed/deck.gl-zarr</a
      >. GPU rescale: -60 °C → 40 °C (grayscale).
    </p>

    <div v-if="props.initTimeCount > 0">
      <label
        class="mb-1.5 block font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >Forecast Run</label
      >
      <input
        v-model.number="initTimeIdxModel"
        type="range"
        :min="0"
        :max="props.initTimeCount - 1"
        class="w-full"
      />
      <div
        class="mt-1.5 flex justify-between font-mono text-2xs tabular-nums text-muted-foreground"
      >
        <span>0</span>
        <span>{{ props.initTimeIdx }}</span>
        <span>{{ props.initTimeCount - 1 }}</span>
      </div>
    </div>
  </MapPanel>
</template>

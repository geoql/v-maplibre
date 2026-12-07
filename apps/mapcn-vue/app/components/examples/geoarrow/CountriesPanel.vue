<script setup lang="ts">
  import type {
    GeoarrowCountriesPanelEmits,
    GeoarrowCountriesPanelProps,
  } from '~/types/geoarrow';

  const props = defineProps<GeoarrowCountriesPanelProps>();

  const emit = defineEmits<GeoarrowCountriesPanelEmits>();
</script>

<template>
  <MapPanel title="GeoArrow Polygons" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      Native
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      IPC →
      <a
        href="https://github.com/geoarrow/deck.gl-geoarrow"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >deck.gl-geoarrow</a
      >. Arrow RecordBatch goes straight to the GPU — no GeoJSON parsing.
    </p>

    <div class="mb-4 grid grid-cols-2 gap-2 font-mono text-caption">
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Rows
        </div>
        <div class="tabular-nums text-foreground">
          <span v-if="props.loading">—</span>
          <span v-else-if="props.table">{{ props.table.numRows }}</span>
          <span v-else>—</span>
        </div>
      </div>
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Payload
        </div>
        <div class="tabular-nums text-foreground">174.7 KB</div>
      </div>
    </div>

    <ExamplesGeoarrowCountriesControls
      :extruded="props.extruded"
      :opacity="props.opacity"
      :elevation-scale="props.elevationScale"
      @update:extruded="emit('update:extruded', $event)"
      @update:opacity="emit('update:opacity', $event)"
      @update:elevation-scale="emit('update:elevationScale', $event)"
    />

    <p
      v-if="props.loading"
      class="mt-2 font-mono text-2xs uppercase tracking-caps text-muted-foreground"
    >
      Loading natural-earth.arrows…
    </p>
    <p
      v-else-if="props.error"
      class="mt-2 font-mono text-2xs uppercase tracking-caps text-destructive"
    >
      {{ props.error }}
    </p>
  </MapPanel>
</template>

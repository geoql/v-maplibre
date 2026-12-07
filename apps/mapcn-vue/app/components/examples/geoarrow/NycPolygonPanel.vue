<script setup lang="ts">
  import type {
    GeoarrowNycPolygonPanelEmits,
    GeoarrowNycPolygonPanelProps,
  } from '~/types/geoarrow';
  import { Button } from '#shell/components/ui/button';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<GeoarrowNycPolygonPanelProps>();

  const emit = defineEmits<GeoarrowNycPolygonPanelEmits>();
</script>

<template>
  <MapPanel title="GeoArrow MultiPolygon" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      NYC boroughs from a synthetic
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      MultiPolygon — three disjoint shapes in a single row.
    </p>

    <div class="mb-4 grid grid-cols-2 gap-2 font-mono text-caption">
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Rows
        </div>
        <div class="tabular-nums text-foreground">
          <span v-if="props.loading">—</span>
          <span v-else-if="props.error" class="text-destructive">err</span>
          <span v-else-if="props.table">{{ props.table.numRows }}</span>
          <span v-else>—</span>
        </div>
      </div>
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Format
        </div>
        <div class="tabular-nums text-foreground">MultiPolygon</div>
      </div>
    </div>

    <div v-if="props.error" class="mb-3 text-xs text-destructive">
      {{ props.error }}
    </div>

    <div class="space-y-3">
      <div>
        <div
          class="mb-1.5 font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          Mode
        </div>
        <Button
          variant="outline"
          size="sm"
          class="w-full"
          @click="emit('update:extruded', !props.extruded)"
        >
          {{ props.extruded ? '3D extruded' : 'Flat polygons' }}
        </Button>
      </div>
      <div v-show="props.extruded">
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Elevation</span>
          <span class="tabular-nums">{{ props.elevationScale[0] }}m</span>
        </div>
        <Slider
          :model-value="props.elevationScale"
          :min="100"
          :max="20000"
          :step="100"
          @update:model-value="emit('update:elevationScale', $event)"
        />
      </div>
      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Fill opacity</span>
          <span class="tabular-nums">{{ props.opacity[0] }}</span>
        </div>
        <Slider
          :model-value="props.opacity"
          :min="50"
          :max="255"
          :step="1"
          @update:model-value="emit('update:opacity', $event)"
        />
      </div>
    </div>
  </MapPanel>
</template>

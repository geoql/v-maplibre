<script setup lang="ts">
  import type {
    GeoarrowMixedPanelEmits,
    GeoarrowMixedPanelProps,
  } from '~/types/geoarrow';
  import { Slider } from '#shell/components/ui/slider';

  defineProps<GeoarrowMixedPanelProps>();

  const emit = defineEmits<GeoarrowMixedPanelEmits>();
</script>

<template>
  <MapPanel title="All Geometry Types" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      Three
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      IPC files — points, lines, polygons — rendered through one MapboxOverlay.
    </p>

    <div v-if="error" class="mb-3 text-xs text-destructive">
      {{ error }}
    </div>
    <div v-else-if="loading" class="mb-3 text-xs text-muted-foreground">
      Loading Arrow files…
    </div>

    <div class="space-y-3">
      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Point size</span>
          <span class="tabular-nums">{{ pointSize[0] }}px</span>
        </div>
        <Slider
          :model-value="pointSize"
          :min="2"
          :max="40"
          :step="1"
          @update:model-value="emit('update:pointSize', $event)"
        />
      </div>

      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Line width</span>
          <span class="tabular-nums">{{ lineWidth[0] }}×</span>
        </div>
        <Slider
          :model-value="lineWidth"
          :min="1"
          :max="20"
          :step="1"
          @update:model-value="emit('update:lineWidth', $event)"
        />
      </div>

      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Polygon opacity</span>
          <span class="tabular-nums">{{ polyOpacity[0] }}</span>
        </div>
        <Slider
          :model-value="polyOpacity"
          :min="50"
          :max="255"
          :step="1"
          @update:model-value="emit('update:polyOpacity', $event)"
        />
      </div>
    </div>
  </MapPanel>
</template>

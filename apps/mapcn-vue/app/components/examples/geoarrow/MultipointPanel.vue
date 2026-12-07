<script setup lang="ts">
  import type {
    GeoarrowMultipointPanelEmits,
    GeoarrowMultipointPanelProps,
  } from '~/types/geoarrow';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<GeoarrowMultipointPanelProps>();

  const emit = defineEmits<GeoarrowMultipointPanelEmits>();
</script>

<template>
  <MapPanel title="GeoArrow Multipoint" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      Individual points from a
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      MultiPoint encoding — each city is a discrete dot rather than a cluster
      halo.
    </p>

    <div class="mb-4 grid grid-cols-2 gap-2 font-mono text-caption">
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Cities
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
        <div class="tabular-nums text-foreground">MultiPoint</div>
      </div>
    </div>

    <div v-if="props.error" class="mb-3 text-xs text-destructive">
      {{ props.error }}
    </div>

    <div class="space-y-3">
      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Dot size</span>
          <span class="tabular-nums">{{ props.pointSize[0] }}px</span>
        </div>
        <Slider
          :model-value="props.pointSize"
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
          <span>Opacity</span>
          <span class="tabular-nums"
            >{{ Math.round(((props.opacity[0] ?? 255) / 255) * 100) }}%</span
          >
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

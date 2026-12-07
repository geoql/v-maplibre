<script setup lang="ts">
  import type {
    GeoarrowMultiLinePanelEmits,
    GeoarrowMultiLinePanelProps,
  } from '~/types/geoarrow';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<GeoarrowMultiLinePanelProps>();

  const emit = defineEmits<GeoarrowMultiLinePanelEmits>();

  const rowCount = computed(() => props.table?.numRows ?? null);
</script>

<template>
  <MapPanel title="GeoArrow MultiLine" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      Country boundaries from a
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      MultiLineString encoding — one row per country, each holding multiple
      border rings.
    </p>

    <div class="mb-4 grid grid-cols-2 gap-2 font-mono text-caption">
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Rows
        </div>
        <div class="tabular-nums text-foreground">
          <span v-if="props.loading">—</span>
          <span v-else-if="props.error" class="text-destructive">err</span>
          <span v-else-if="rowCount !== null">{{ rowCount }}</span>
          <span v-else>—</span>
        </div>
      </div>
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Format
        </div>
        <div class="tabular-nums text-foreground">MultiLineString</div>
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
          <span>Width scale</span>
          <span class="tabular-nums">{{ props.widthScale[0] }}×</span>
        </div>
        <Slider
          :model-value="props.widthScale"
          :min="1"
          :max="10"
          :step="1"
          @update:model-value="emit('update:widthScale', $event)"
        />
      </div>

      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Opacity</span>
          <span class="tabular-nums"
            >{{ Math.round(((props.opacity[0] ?? 180) / 255) * 100) }}%</span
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

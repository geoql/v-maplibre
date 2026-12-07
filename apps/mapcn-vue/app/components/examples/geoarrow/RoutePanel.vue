<script setup lang="ts">
  import type {
    GeoarrowRoutePanelEmits,
    GeoarrowRoutePanelProps,
  } from '~/types/geoarrow';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<GeoarrowRoutePanelProps>();

  const emit = defineEmits<GeoarrowRoutePanelEmits>();

  const rowCount = computed(() => props.table?.numRows ?? null);
</script>

<template>
  <MapPanel title="GeoArrow LineStrings" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      Three famous travel routes from a
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      LineString encoding — coast-to-coast US, London → Tokyo, and Nile Delta.
    </p>

    <div class="mb-4 grid grid-cols-2 gap-2 font-mono text-caption">
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Routes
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
        <div class="tabular-nums text-foreground">LineString</div>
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
          :max="30"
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
            >{{ Math.round(((props.opacity[0] ?? 200) / 255) * 100) }}%</span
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

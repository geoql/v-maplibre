<script setup lang="ts">
  import type {
    GeoarrowTextPanelEmits,
    GeoarrowTextPanelProps,
  } from '~/types/geoarrow';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<GeoarrowTextPanelProps>();

  const emit = defineEmits<GeoarrowTextPanelEmits>();

  const rowCount = computed(() => props.table?.numRows ?? null);

  function handleFontSize(value: number[] | undefined): void {
    if (value) emit('update:fontSize', value);
  }
</script>

<template>
  <MapPanel title="GeoArrow Text" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      Text labels driven by a
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      Point geometry plus a separate
      <span class="font-mono text-foreground">name</span>
      column.
    </p>

    <div class="mb-4 grid grid-cols-2 gap-2 font-mono text-caption">
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Labels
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
        <div class="tabular-nums text-foreground">Point + name</div>
      </div>
    </div>

    <div v-if="props.error" class="mb-3 text-xs text-destructive">
      {{ props.error }}
    </div>

    <div>
      <div
        class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
      >
        <span>Font size</span>
        <span class="tabular-nums">{{ props.fontSize[0] }}px</span>
      </div>
      <Slider
        :model-value="props.fontSize"
        :min="8"
        :max="48"
        :step="1"
        @update:model-value="handleFontSize"
      />
    </div>
  </MapPanel>
</template>

<script setup lang="ts">
  import type {
    GeoarrowTripsPanelEmits,
    GeoarrowTripsPanelProps,
  } from '~/types/geoarrow';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<GeoarrowTripsPanelProps>();

  const emit = defineEmits<GeoarrowTripsPanelEmits>();
</script>

<template>
  <MapPanel title="GeoArrow Trips" panel-width="w-72">
    <p class="mb-3 text-xs text-muted-foreground">
      Animated trips from a
      <a
        href="https://geoarrow.org"
        target="_blank"
        rel="noopener noreferrer"
        class="font-mono text-primary hover:underline"
        >GeoArrow</a
      >
      LineString + parallel timestamps column — the animation head walks each
      path.
    </p>

    <div class="mb-4 grid grid-cols-2 gap-2 font-mono text-caption">
      <div class="rounded-sm border border-border bg-background/40 px-2 py-1.5">
        <div class="text-3xs uppercase tracking-caps text-muted-foreground">
          Trips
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
        <div class="tabular-nums text-foreground">Trips</div>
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
          <span>Time</span>
          <span class="tabular-nums">{{ props.currentTime[0] }}ms</span>
        </div>
        <Slider
          :model-value="props.currentTime"
          :min="0"
          :max="props.maxTime"
          :step="1000"
          @update:model-value="emit('update:currentTime', $event)"
        />
      </div>
      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Trail length</span>
          <span class="tabular-nums">{{ props.trailLength[0] }}</span>
        </div>
        <Slider
          :model-value="props.trailLength"
          :min="10"
          :max="200"
          :step="1"
          @update:model-value="emit('update:trailLength', $event)"
        />
      </div>
      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Speed</span>
          <span class="tabular-nums">{{ props.speed[0] }}</span>
        </div>
        <Slider
          :model-value="props.speed"
          :min="10"
          :max="500"
          :step="10"
          @update:model-value="emit('update:speed', $event)"
        />
      </div>
    </div>
  </MapPanel>
</template>

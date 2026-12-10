<script setup lang="ts">
  import type { GlobeToMercatorZoomGaugeProps } from '~/types/globe-to-mercator';

  const props = defineProps<GlobeToMercatorZoomGaugeProps>();

  /** A zoom as a share of the gauge width, for an inline `left` or `width`. */
  function percent(value: number): string {
    const clamped = Math.min(props.maxZoom, Math.max(0, value));
    return `${(clamped / props.maxZoom) * 100}%`;
  }

  const bandStart = computed(() => props.threshold - props.band);
  const mercatorStyle = computed(() => ({
    left: percent(props.threshold),
    right: 0,
  }));
  const bandStyle = computed(() => ({
    left: percent(bandStart.value),
    width: percent(props.band),
  }));
  const markerStyle = computed(() => ({ left: percent(props.zoom) }));
  const ticks = computed(() => [
    { label: '0', style: { left: '0%' } },
    {
      label: `${bandStart.value.toFixed(1)}–${props.threshold}`,
      style: { left: percent(bandStart.value + props.band / 2) },
    },
    { label: String(props.maxZoom), style: { left: '100%' } },
  ]);
</script>

<template>
  <div>
    <div
      class="relative h-2 rounded-sm bg-muted"
      role="meter"
      aria-label="Zoom"
      :aria-valuenow="Number(props.zoom.toFixed(2))"
      aria-valuemin="0"
      :aria-valuemax="props.maxZoom"
    >
      <div
        class="absolute inset-y-0 rounded-r-sm bg-primary/25"
        :style="mercatorStyle"
      ></div>
      <div class="absolute inset-y-0 bg-primary/50" :style="bandStyle"></div>
      <div
        class="absolute -top-1 h-4 w-0.5 -translate-x-1/2 rounded-sm bg-foreground transition-all duration-100 motion-reduce:transition-none"
        :style="markerStyle"
      ></div>
    </div>
    <div
      class="relative mt-1.5 h-4 font-mono text-caption text-muted-foreground"
    >
      <span
        v-for="tick in ticks"
        :key="tick.label"
        class="absolute -translate-x-1/2 tabular-nums first:translate-x-0 last:-translate-x-full"
        :style="tick.style"
      >
        {{ tick.label }}
      </span>
    </div>
  </div>
</template>

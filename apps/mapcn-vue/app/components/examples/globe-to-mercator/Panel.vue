<script setup lang="ts">
  import type {
    GlobeToMercatorPanelEmits,
    GlobeToMercatorPanelProps,
  } from '~/types/globe-to-mercator';

  const props = defineProps<GlobeToMercatorPanelProps>();
  const emit = defineEmits<GlobeToMercatorPanelEmits>();

  const GAUGE_MAX_ZOOM = 16;
  const OPTION_IDLE = 'border-border bg-background hover:bg-muted';

  const projectionLabel = computed(() =>
    props.projection === 'globe' ? 'Globe' : 'Mercator',
  );
  const zoomLabel = computed(() => props.zoom.toFixed(2));

  function getCityClass(name: string): string {
    return props.currentCity === name
      ? 'border-primary bg-primary/10 text-primary'
      : OPTION_IDLE;
  }
</script>

<template>
  <MapPanel title="Globe to Mercator" panel-width="w-80">
    <div class="space-y-5">
      <div aria-live="polite">
        <p
          class="font-mono text-caption font-medium tracking-widest text-muted-foreground uppercase"
        >
          Projection
        </p>
        <div class="mt-1 flex items-baseline justify-between">
          <span class="text-2xl font-bold tracking-tight">
            {{ projectionLabel }}
          </span>
          <span class="font-mono text-sm tabular-nums text-muted-foreground">
            z {{ zoomLabel }}
          </span>
        </div>
      </div>

      <div>
        <ExamplesGlobeToMercatorZoomGauge
          :zoom="props.zoom"
          :threshold="props.threshold"
          :band="props.band"
          :max-zoom="GAUGE_MAX_ZOOM"
        />
        <p class="mt-2 text-xs text-muted-foreground">
          Mercator from zoom {{ props.threshold }}. Back to globe below zoom
          {{ (props.threshold - props.band).toFixed(1) }}, so a pinch on the
          threshold does not flip it back and forth.
        </p>
      </div>

      <div>
        <h3 class="mb-2 text-sm font-medium">Fly to a city</h3>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="city in props.cities"
            :key="city.name"
            type="button"
            class="rounded-md border px-3 py-1.5 text-sm transition-colors"
            :class="getCityClass(city.name)"
            @click="emit('flyTo', city)"
          >
            {{ city.name }}
          </button>
        </div>
      </div>

      <button
        type="button"
        class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm transition-colors hover:bg-muted"
        @click="emit('reset')"
      >
        <Icon name="lucide:globe" class="mr-1 inline-block size-4" />
        Back to the globe
      </button>
    </div>
  </MapPanel>
</template>

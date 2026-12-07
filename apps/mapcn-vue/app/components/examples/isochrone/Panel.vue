<script setup lang="ts">
  import type {
    IsochronePanelEmits,
    IsochronePanelProps,
  } from '~/types/isochrone';

  defineProps<IsochronePanelProps>();
  const emit = defineEmits<IsochronePanelEmits>();
</script>

<template>
  <MapPanel title="Isochrone">
    <div class="mb-3">
      <h3 class="mb-2 text-xs font-medium">Metric</h3>
      <div class="flex gap-1.5">
        <button
          class="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors"
          :class="[
            selectedMetric === 'time'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted hover:bg-muted/80',
          ]"
          :disabled="isLoading"
          @click="emit('metricChange', 'time')"
        >
          <Icon name="lucide:clock" class="size-3.5" />
          Time
        </button>
        <button
          class="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors"
          :class="[
            selectedMetric === 'distance'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted hover:bg-muted/80',
          ]"
          :disabled="isLoading"
          @click="emit('metricChange', 'distance')"
        >
          <Icon name="lucide:ruler" class="size-3.5" />
          Distance
        </button>
      </div>
    </div>

    <div>
      <h3 class="mb-2 text-xs font-medium">Transport</h3>
      <div class="flex gap-1.5">
        <button
          v-for="mode in transportModes"
          :key="mode.value"
          class="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors"
          :class="modeClass(mode.value)"
          :disabled="isLoading"
          @click="emit('modeChange', mode.value)"
        >
          <Icon :name="mode.icon" class="size-3.5" />
          {{ mode.label }}
        </button>
      </div>
    </div>

    <p class="mt-3 text-xs text-muted-foreground">
      Drag the red marker to change origin.
    </p>
  </MapPanel>
</template>

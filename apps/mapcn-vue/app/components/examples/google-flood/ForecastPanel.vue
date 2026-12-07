<script setup lang="ts">
  import type {
    GoogleFloodForecastPanelEmits,
    GoogleFloodForecastPanelProps,
  } from '~/types/flood';

  const props = defineProps<GoogleFloodForecastPanelProps>();

  const emit = defineEmits<GoogleFloodForecastPanelEmits>();
</script>

<template>
  <MapPanel title="Flood Forecast" panel-width="w-72">
    <ExamplesGoogleFloodRegionSelector
      :model-value="props.regionCode"
      @update:model-value="emit('regionChange', $event)"
    />

    <div class="border-t border-border">
      <ExamplesGoogleFloodStatusPanel
        :markers="props.floodMarkers"
        :loading="props.loading"
        :error="props.error"
        :last-fetch="props.lastFetch"
        @refresh="emit('refresh')"
      />
    </div>

    <div class="border-t border-border">
      <ExamplesGoogleFloodGaugeForecastChart
        :forecast="props.selectedGauge?.forecast"
        :loading="props.selectedGauge?.forecastLoading ?? false"
        :selected="!!props.selectedGauge"
      />
    </div>

    <div class="border-t border-border">
      <ExamplesGoogleFloodEventsPanel
        :events="props.significantEvents"
        :loading="props.loading"
      />
    </div>
  </MapPanel>
</template>

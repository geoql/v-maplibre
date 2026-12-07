<script setup lang="ts">
  usePageGeo({
    title: 'Flood Forecasting - mapcn-vue Examples',
    description:
      'Global flood visualization powered by Google Groundsource: 2.6M+ historical flash flood events from 2000 to 2026.',
  });

  defineOgImage('SiteDoc', {
    title: 'Flood Forecasting',
    description:
      'Global flood visualization with 2.6M+ historical events from Google Groundsource.',
    category: 'Examples',
  });

  const {
    mapProps,
    mapHandlers,
    counterProps,
    yearRange,
    minYear,
    maxYear,
    loading,
    yearCounts,
    codeExample,
  } = useFloodForecastingExample();
</script>

<template>
  <ComponentDemo
    title="Flood Forecasting"
    description="Global flood visualization powered by Google Groundsource — an AI-generated dataset of 2.6M+ historical flash flood events spanning 2000–2026, now powering forecasts on Google Flood Hub."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesFloodMapContainer v-bind="mapProps" v-on="mapHandlers" />
        <template #fallback>
          <div class="size-full bg-black"></div>
        </template>
      </ClientOnly>

      <ExamplesFloodEventCounter v-bind="counterProps" />

      <div
        class="absolute bottom-4 left-1/2 z-10 w-9/10 max-w-105 -translate-x-1/2"
      >
        <ExamplesFloodTimeSlider
          v-model="yearRange"
          :min="minYear"
          :max="maxYear"
          :loading="loading"
          :year-counts="yearCounts"
        />
      </div>
    </div>
  </ComponentDemo>
</template>

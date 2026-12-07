<script setup lang="ts">
  usePageGeo({
    title: 'Real-Time Flood Monitoring - mapcn-vue Examples',
    description:
      'Live flood severity, inundation maps, and gauge forecasts powered by Google Flood Forecasting API across 20+ countries.',
  });

  defineOgImage('SiteDoc', {
    title: 'Real-Time Flood Monitoring',
    description:
      'Live flood severity and gauge forecasts from Google Flood Forecasting API.',
    category: 'Examples',
  });

  const {
    regionCode,
    loading,
    error,
    floodMarkers,
    significantEvents,
    polygons,
    selectedGauge,
    lastFetch,
    getSeverityColor,
    getSeverityRadius,
    mapCenter,
    mapZoom,
    handleRegionChange,
    handleSelectGauge,
    handleClosePopup,
    handleRefresh,
    codeExample,
  } = useGoogleFloodExample();
</script>

<template>
  <ComponentDemo
    title="Real-Time Flood Monitoring"
    description="Live flood severity, inundation maps, and gauge forecasts from the Google Flood Forecasting API. Select a region, click a gauge marker to see details and forecasts."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesGoogleFloodMap
        :markers="floodMarkers"
        :polygons="polygons"
        :selected-gauge="selectedGauge"
        :center="mapCenter"
        :zoom="mapZoom"
        :get-severity-color="getSeverityColor"
        :get-severity-radius="getSeverityRadius"
        class="size-full"
        @select-gauge="handleSelectGauge"
        @close-popup="handleClosePopup"
      />

      <div
        v-if="loading && floodMarkers.length === 0"
        class="absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-lg border border-border/50 bg-background/90 px-4 py-2 shadow-sm backdrop-blur-sm"
      >
        <div class="flex items-center gap-2 text-sm text-muted-foreground">
          <Icon
            name="lucide:loader-2"
            class="size-4 animate-spin text-primary"
          />
          Loading flood data…
        </div>
      </div>

      <ExamplesGoogleFloodForecastPanel
        :region-code="regionCode"
        :flood-markers="floodMarkers"
        :loading="loading"
        :error="error"
        :last-fetch="lastFetch"
        :selected-gauge="selectedGauge"
        :significant-events="significantEvents"
        @region-change="handleRegionChange"
        @refresh="handleRefresh"
      />
    </div>
  </ComponentDemo>
</template>

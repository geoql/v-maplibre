<script setup lang="ts">
  usePageGeo({
    title: 'Isochrone Map - mapcn-vue Examples',
    description:
      'Visualize travel time or distance zones showing areas reachable from a point.',
  });

  defineOgImage('SiteDoc', {
    title: 'Isochrone Map',
    description:
      'Visualize travel time or distance zones showing areas reachable from a point.',
    category: 'MapLibre',
  });

  const {
    mapStyle,
    mapOptions,
    mapLoaded,
    isLoading,
    error,
    originPoint,
    isochroneData,
    selectedMetric,
    selectedMode,
    transportModes,
    legendItems,
    legendTitle,
    getModeClass,
    handleMapLoad,
    handleMarkerDragEnd,
    handleModeChange,
    handleMetricChange,
    codeExample,
  } = useIsochroneExample();
</script>

<template>
  <ComponentDemo
    title="Isochrone Map"
    description="Visualize travel time or distance zones showing areas reachable from a point. Drag the marker to change the origin."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesIsochroneMapContainer
          :map-options="mapOptions"
          :map-key="mapStyle"
          :map-loaded="mapLoaded"
          :isochrone-data="isochroneData"
          :origin-point="originPoint"
          :legend-items="legendItems"
          :legend-title="legendTitle"
          @loaded="handleMapLoad"
          @marker-drag-end="handleMarkerDragEnd"
        />
        <template #fallback>
          <div class="flex h-full items-center justify-center bg-muted">
            <Icon
              name="lucide:loader-2"
              class="size-8 animate-spin text-muted-foreground"
            />
          </div>
        </template>
      </ClientOnly>

      <ExamplesIsochroneStatusOverlay :is-loading="isLoading" :error="error" />

      <ExamplesIsochronePanel
        :selected-metric="selectedMetric"
        :selected-mode="selectedMode"
        :transport-modes="transportModes"
        :is-loading="isLoading"
        :mode-class="getModeClass"
        @metric-change="handleMetricChange"
        @mode-change="handleModeChange"
      />
    </div>
  </ComponentDemo>
</template>

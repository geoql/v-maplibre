<script setup lang="ts">
  import type { ViewportBounds, PromapSearchResult } from '~/types/promap';
  import type MapContainer from '~/components/examples/promap/MapContainer.vue';

  usePageGeo({
    title: 'Home Price Explorer - mapcn-vue Examples',
    description:
      'Interactive US home price bubble map at the ZIP code level with LocalView: viewport-based quintile re-bucketing that reveals local variation.',
  });

  defineOgImage('SiteDoc', {
    title: 'Home Price Explorer',
    description: 'US ZIP-level home price bubbles with LocalView re-bucketing.',
    category: 'Examples',
  });

  const { mapStyle } = useMapStyle();

  const {
    allData,
    isLoading,
    loadingMessage,
    loadError,
    viewMode,
    localView,
    hoveredZip,
    renderPoints,
    viewportStats,
    legendBuckets,
    searchResults,
    updateViewport,
    setViewMode,
    toggleLocalView,
    setHoveredZip,
    setSearchQuery,
    codeExample,
  } = usePromapData();
  const mapContainerRef = ref<InstanceType<typeof MapContainer> | null>(null);

  function handleViewportChange(bounds: ViewportBounds): void {
    updateViewport(bounds);
  }

  function handleSelectResult(result: PromapSearchResult): void {
    mapContainerRef.value?.flyTo(result.coordinates, 10);
  }
</script>

<template>
  <ComponentDemo
    title="Home Price Explorer"
    description="Interactive US home price bubble map at the ZIP code level with LocalView — viewport-based quintile re-bucketing that reveals local variation hidden at national scale."
    :code="codeExample"
    registry="map-deckgl-core"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesPromapStatusOverlay
        :is-loading="isLoading"
        :loading-message="loadingMessage"
        :load-error="loadError"
      />

      <ExamplesPromapMapContainer
        ref="mapContainerRef"
        :render-points="renderPoints"
        :legend-buckets="legendBuckets"
        :hovered-zip="hoveredZip"
        :view-mode="viewMode"
        :local-view="localView"
        :map-style="mapStyle"
        class="size-full"
        @viewport-change="handleViewportChange"
        @hover-zip="setHoveredZip"
      />
      <MapPanel title="ProMap" panel-width="w-72">
        <ExamplesPromapControlPanel
          :view-mode="viewMode"
          :local-view="localView"
          :stats="viewportStats"
          :search-results="searchResults"
          :total-points="allData.length"
          @set-mode="setViewMode"
          @toggle-local-view="toggleLocalView"
          @search="setSearchQuery"
          @select-result="handleSelectResult"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

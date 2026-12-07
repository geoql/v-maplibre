<script setup lang="ts">
  usePageGeo({
    title: 'Climate Equivalents - mapcn-vue Examples',
    description:
      'Click a country to see it split into Köppen-Geiger climate zones, each labeled with another country that shares that same climate.',
    dateModified: '2026-06-06',
  });

  defineOgImage('SiteDoc', {
    title: 'Climate Equivalents',
    description:
      'Click a country to see its climate zones matched to other countries worldwide.',
    category: 'Examples',
  });

  const {
    isLoading,
    error,
    mapProps,
    mapHandlers,
    panelProps,
    panelHandlers,
    overlayProps,
    overlayHandlers,
    codeExample,
  } = useClimatePage();
</script>

<template>
  <ComponentDemo
    title="Climate Equivalents"
    description="Click a country to see it split into Köppen-Geiger climate zones, each labeled with the country that has the most area in that climate worldwide."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesClimateLoadState :is-loading="isLoading" :error="error">
        <ClientOnly>
          <div class="relative size-full">
            <ExamplesClimateMapContainer v-bind="mapProps" v-on="mapHandlers" />

            <ExamplesClimateSidePanel
              v-bind="panelProps"
              v-on="panelHandlers"
            />

            <ExamplesClimateOverlays
              v-bind="overlayProps"
              v-on="overlayHandlers"
            />
          </div>

          <template #fallback>
            <ExamplesClimateMapFallback />
          </template>
        </ClientOnly>
      </ExamplesClimateLoadState>
    </div>
  </ComponentDemo>
</template>

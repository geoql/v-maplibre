<script setup lang="ts">
  usePageGeo({
    title: 'Choropleth Map - mapcn-vue Examples',
    description:
      'Color-coded region map showing data values by geographic area. Compare MapLibre GL and deck.gl implementations.',
  });

  defineOgImage('SiteDoc', {
    title: 'Choropleth Map',
    description:
      'Color-coded region map showing data values by geographic area. Compare MapLibre GL and deck.gl implementations.',
    category: 'Examples',
  });

  const {
    tabProps,
    tabHandlers,
    maplibreProps,
    maplibreHandlers,
    deckglProps,
    deckglHandlers,
    hoverProps,
    loadStateProps,
    codeExample,
  } = useChoroplethExample();
</script>

<template>
  <ComponentDemo
    title="Choropleth Map"
    description="US unemployment rates by state. Compare MapLibre GL native and deck.gl implementations using real GeoJSON data."
    :code="codeExample"
    full-width
    registry="map-layers"
    class="h-full"
  >
    <div class="relative size-full min-w-0">
      <ExamplesChoroplethTabSwitcher v-bind="tabProps" v-on="tabHandlers" />
      <ClientOnly>
        <ExamplesChoroplethLoadState v-bind="loadStateProps">
          <ExamplesChoroplethMapLibreView
            v-if="maplibreProps"
            v-bind="maplibreProps"
            v-on="maplibreHandlers"
          />
          <ExamplesChoroplethDeckglView
            v-else-if="deckglProps"
            v-bind="deckglProps"
            v-on="deckglHandlers"
          />
        </ExamplesChoroplethLoadState>

        <template #fallback>
          <div class="flex h-full items-center justify-center bg-muted">
            <Icon
              name="lucide:loader-2"
              class="size-8 animate-spin text-muted-foreground"
            />
          </div>
        </template>
      </ClientOnly>

      <ExamplesChoroplethHoverCard v-if="hoverProps" v-bind="hoverProps" />
    </div>
  </ComponentDemo>
</template>

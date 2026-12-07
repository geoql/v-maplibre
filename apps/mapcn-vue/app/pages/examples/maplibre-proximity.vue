<script setup lang="ts">
  usePageGeo({
    title: 'Proximity Map - mapcn-vue Examples',
    description:
      'Visualize distances and connections between multiple locations.',
  });

  defineOgImage('SiteDoc', {
    title: 'Proximity Map',
    description:
      'Visualize distances and connections between multiple locations.',
    category: 'MapLibre',
  });

  const {
    mapProps,
    mapHandlers,
    locationListProps,
    locationListHandlers,
    connectionTableProps,
    codeExample,
  } = useProximityExample();
</script>

<template>
  <ComponentDemo
    title="Proximity Map"
    description="Visualize distances and connections between multiple locations. Useful for logistics planning, network analysis, and proximity calculations."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesProximityMapContainer v-bind="mapProps" v-on="mapHandlers" />
        <template #fallback>
          <div class="flex h-full items-center justify-center bg-muted">
            <Icon
              name="lucide:loader-2"
              class="size-8 animate-spin text-muted-foreground"
            />
          </div>
        </template>
      </ClientOnly>

      <MapPanel title="Connections" panel-width="w-72">
        <ExamplesProximityLocationList
          v-bind="locationListProps"
          v-on="locationListHandlers"
        />
        <ExamplesProximityConnectionTable v-bind="connectionTableProps" />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

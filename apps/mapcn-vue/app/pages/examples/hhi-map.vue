<script setup lang="ts">
  usePageGeo({
    title: 'HHI Map - mapcn-vue Examples',
    description:
      'US Vehicle Market Concentration (Herfindahl-Hirschman Index) interactive census tract map with dynamic filtering by group, level, and year.',
  });

  defineOgImage('SiteDoc', {
    title: 'HHI Map',
    description:
      'US Vehicle Market Concentration (HHI) Map - Interactive census tract viewer.',
    category: 'Examples',
  });

  const { mapProps, mapHandlers, panelProps, panelHandlers, codeExample } =
    useHhiMapExample();
</script>

<template>
  <ComponentDemo
    title="HHI Map"
    description="US Vehicle Market Concentration (Herfindahl-Hirschman Index) - Interactive census tract map viewer with dynamic filtering."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesHhiMapContainer v-bind="mapProps" v-on="mapHandlers" />
        <template #fallback>
          <div class="size-full animate-pulse bg-muted"></div>
        </template>
      </ClientOnly>
      <ExamplesHhiSidePanel v-bind="panelProps" v-on="panelHandlers" />
    </div>
  </ComponentDemo>
</template>

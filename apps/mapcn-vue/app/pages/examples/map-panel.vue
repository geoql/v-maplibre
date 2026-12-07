<script setup lang="ts">
  import {
    VMap,
    VMapPanel,
    VControlNavigation,
    VControlScale,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Map Panel - mapcn-vue Examples',
    description:
      'A side panel on wide screens and a bottom sheet with a one-row peek bar on phones.',
  });

  defineOgImage('SiteDoc', {
    title: 'Map Panel',
    description:
      'A side panel on wide screens and a bottom sheet with a one-row peek bar on phones.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const { cities, initialCenter, selected, onLoaded, select } =
    useMapPanelExample();

  const mapOptions = computed(() => ({
    container: `map-panel-${mapId}`,
    style: mapStyle.value,
    center: initialCenter,
    zoom: 2,
  }));

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';
  const codeExample = `${SCRIPT_START}
    import { VMap, VMapPanel, VControlScale } from '@geoql/v-maplibre';
    // or the Tailwind copy: npx shadcn-vue add https://mapcn-vue.geoql.in/r/map-panel
  ${SCRIPT_END}

  <template>
    <div class="relative h-dvh">
      <VMap :options="mapOptions" class="size-full">
        <VControlScale position="bottom-left" />
      </VMap>
      <!-- side panel ≥ 768 px; bottom sheet below; peek = one-row bar -->
      <VMapPanel title="Cities" peek>
        <template #peek>{{ selected.name }} · {{ selected.population }}</template>
        <CityList @select="select" />
      </VMapPanel>
    </div>
  </template>`;
</script>

<template>
  <ComponentDemo
    title="Map Panel"
    description="A side panel on wide screens, a bottom sheet with a drag handle on phones. With peek, the closed sheet is one row, so the map keeps most of the screen."
    :code="codeExample"
    full-width
    registry="map-panel"
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
        </VMap>
        <VMapPanel title="Cities" peek>
          <template #peek>
            {{ selected.name }} · {{ selected.population }}
          </template>
          <ExamplesMapPanelCityList
            :cities="cities"
            :selected="selected"
            @select="select"
          />
        </VMapPanel>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

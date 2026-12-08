<script setup lang="ts">
  import type { Map as MaplibreMap } from 'maplibre-gl';
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Layer Switcher - mapcn-vue Examples',
    description:
      'Dynamic basemap/style switching between satellite, terrain, streets, and more.',
  });

  defineOgImage('SiteDoc', {
    title: 'Layer Switcher',
    description:
      'Dynamic basemap/style switching between satellite, terrain, streets, and more.',
    category: 'MapLibre',
  });

  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);

  const mapOptions = computed(() => ({
    container: `layer-switcher-map-${mapId}`,
    style: currentStyle.value.url,
    center: [-74.006, 40.7128] as [number, number],
    zoom: 12,
  }));

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
  }

  const { mapStyles, currentStyleId, currentStyle, selectStyle, codeExample } =
    useLayerSwitcherExample();
</script>

<template>
  <ComponentDemo
    title="Layer Switcher"
    description="Switch between different basemap styles dynamically. Includes light, dark, voyager, and other free map styles."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0">
      <div class="relative size-full overflow-hidden">
        <ClientOnly>
          <VMap
            :key="currentStyleId"
            :options="mapOptions"
            class="size-full"
            @loaded="handleMapLoad"
          >
            <VControlNavigation position="top-right" />
            <VControlScale position="bottom-left" />
          </VMap>
          <template #fallback>
            <div class="flex h-full items-center justify-center bg-muted">
              <Icon
                name="lucide:loader-2"
                class="size-8 animate-spin text-muted-foreground"
              />
            </div>
          </template>
        </ClientOnly>

        <ExamplesLayerSwitcherControl
          :styles="mapStyles"
          :current-style-id="currentStyleId"
          :current-style="currentStyle"
          @select="selectStyle"
        />
      </div>

      <ExamplesLayerSwitcherQuickSelect
        :styles="mapStyles"
        :current-style-id="currentStyleId"
        @select="selectStyle"
      />
    </div>
  </ComponentDemo>
</template>

<script setup lang="ts">
  import {
    VMap,
    VMarker,
    VControlNavigation,
    VControlScale,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Markers & Popups - mapcn-vue Examples',
    description: 'Interactive markers with popup information.',
  });

  defineOgImage('SiteDoc', {
    title: 'Markers & Popups',
    description: 'Interactive markers with popup information.',
    category: 'Examples',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `markers-example-${mapId}`,
    style: mapStyle.value,
    center: [-74.006, 40.7128] as [number, number],
    zoom: 12,
  }));

  const { markers, codeExample } = useMarkersExample();
</script>

<template>
  <ComponentDemo
    title="Markers & Popups"
    description="Interactive markers with popup information. Click a marker to see the popup."
    :code="codeExample"
    registry="map"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VMarker
            v-for="marker in markers"
            :key="marker.title"
            :coordinates="marker.coordinates"
          >
            <div class="p-2">
              <h3 class="font-bold">
                {{ marker.title }}
              </h3>
              <p class="text-sm text-muted-foreground">
                {{ marker.description }}
              </p>
            </div>
          </VMarker>
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

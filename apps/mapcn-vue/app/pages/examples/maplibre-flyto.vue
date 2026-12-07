<script setup lang="ts">
  import {
    VControlNavigation,
    VControlScale,
    VMap,
    VMarker,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'FlyTo Animation - mapcn-vue Examples',
    description:
      'Smooth camera animations with flyTo, easeTo, and jumpTo methods.',
  });

  defineOgImage('SiteDoc', {
    title: 'FlyTo Animation',
    description:
      'Smooth camera animations with flyTo, easeTo, and jumpTo methods.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `flyto-map-${mapId}`,
    style: mapStyle.value,
    center: [-74.006, 40.7128] as [number, number],
    zoom: 10,
  }));

  const {
    cities,
    currentCity,
    animationType,
    duration,
    handleMapLoad,
    flyToCity,
    resetView,
    codeExample,
  } = useMaplibreFlytoExample();
</script>

<template>
  <ComponentDemo
    title="FlyTo Animation"
    description="Smooth camera animations using flyTo, easeTo, and jumpTo methods. Click on cities to animate the camera with 3D perspective."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="handleMapLoad"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VMarker
            v-for="city in cities"
            :key="city.name"
            :coordinates="city.coordinates"
          />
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

      <ExamplesMaplibreFlytoPanel
        :cities="cities"
        :current-city="currentCity"
        :animation-type="animationType"
        :duration="duration"
        @update:animation-type="animationType = $event"
        @update:duration="duration = $event"
        @fly-to="flyToCity"
        @reset="resetView"
      />
    </div>
  </ComponentDemo>
</template>

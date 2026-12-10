<script setup lang="ts">
  import { VControlNavigation, VControlScale, VMap } from '@geoql/v-maplibre';

  const DESCRIPTION =
    'A globe at the world scale that becomes mercator at city zoom, with 3D deck.gl columns.';

  usePageGeo({
    title: 'Globe to Mercator - mapcn-vue Examples',
    description: DESCRIPTION,
  });

  defineOgImage('SiteDoc', {
    title: 'Globe to Mercator',
    description: DESCRIPTION,
    category: 'Globe',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const {
    worldView,
    mercatorAboveZoom,
    band,
    cities,
    districts,
    zoom,
    projection,
    currentCity,
    handleMapLoad,
    flyToCity,
    resetView,
    codeExample,
  } = useGlobeToMercatorExample();

  const mapOptions = computed(() => ({
    container: `globe-to-mercator-${mapId}`,
    style: mapStyle.value,
    ...worldView,
    maxPitch: 70,
  }));
</script>

<template>
  <ComponentDemo
    title="Globe to Mercator"
    description="One prop, mercator-above-zoom, makes the map a globe at the world scale and mercator at city zoom. Fly to a city: the flight crosses the threshold without a stop, and on mercator the deck.gl columns depth-test against each other again."
    :code="codeExample"
    registry="map"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          :mercator-above-zoom="mercatorAboveZoom"
          class="size-full"
          @loaded="handleMapLoad"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <ExamplesGlobeToMercatorLayers
            :cities="cities"
            :districts="districts"
          />
        </VMap>
        <template #fallback>
          <div class="size-full bg-muted"></div>
        </template>
      </ClientOnly>

      <ExamplesGlobeToMercatorPanel
        :cities="cities"
        :current-city="currentCity"
        :zoom="zoom"
        :projection="projection"
        :threshold="mercatorAboveZoom"
        :band="band"
        @fly-to="flyToCity"
        @reset="resetView"
      />
    </div>
  </ComponentDemo>
</template>

<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglTrips } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'Trips Animation (deck.gl) - mapcn-vue Examples',
    description: 'Animated path visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Trips Animation (deck.gl)',
    description: 'Animated path visualization.',
    category: 'deck.gl',
  });

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    container: `trips-example-${mapId}`,
    style: mapStyle.value,
    center: [-74.0, 40.72] as [number, number],
    zoom: 12,
    pitch: 45,
    bearing: 0,
  }));

  const {
    tripsData,
    currentTime,
    getPath,
    getTimestamps,
    getColor,
    legendItems,
    codeExample,
  } = useTripsExample();
</script>

<template>
  <ComponentDemo
    title="Trips Animation (deck.gl)"
    description="Animated NYC taxi trips using real data. Orange and teal paths represent different vendors."
    :code="codeExample"
    registry="map-deckgl-geo"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerDeckglTrips
            id="trips"
            :data="tripsData"
            :get-path="getPath"
            :get-timestamps="getTimestamps"
            :get-color="getColor"
            :current-time="currentTime"
            :trail-length="180"
            :width-min-pixels="3"
            :cap-rounded="true"
            :joint-rounded="true"
            :opacity="0.8"
          />
          <VControlLegend
            :layer-ids="['trips']"
            position="bottom-left"
            type="category"
            title="Taxi Vendor"
            :items="legendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

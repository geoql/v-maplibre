<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowTrips } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow Trips (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'Animated travel paths from a GeoArrow IPC file rendered with VLayerDeckglGeoArrowTrips. Each trip has a timestamp column that controls the animation progress along the path.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow Trips',
    description: 'Animated travel paths from a GeoArrow IPC file.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const currentTime = ref<number[]>([0]);
  const speed = ref<number[]>([100]);
  const trailLength = ref<number[]>([80]);

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [30, 20] as [number, number],
    zoom: 1.5,
    pitch: 45,
    bearing: 0,
  }));

  const { table, loading, error, maxTime, getTimestamps, codeExample } =
    useGeoarrowTriplinesExample();

  function updateCurrentTime(value: number[]): void {
    currentTime.value = value;
  }

  function updateTrailLength(value: number[]): void {
    trailLength.value = value;
  }

  function updateSpeed(value: number[]): void {
    speed.value = value;
  }
</script>

<template>
  <ComponentDemo
    title="GeoArrow Trips (deck.gl-geoarrow)"
    description="Animated travel paths from a GeoArrow IPC file. Each trip has a timestamp column that drives the animation along the path."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />

          <VLayerDeckglGeoArrowTrips
            id="geoarrow-trips"
            :data="table"
            :get-timestamps="getTimestamps"
            :current-time="currentTime[0]"
            :trail-length="trailLength[0]"
            :get-color="[180, 220, 255, 220]"
            :get-width="3"
            width-units="pixels"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowTripsPanel
        :table="table"
        :loading="loading"
        :error="error"
        :current-time="currentTime"
        :speed="speed"
        :trail-length="trailLength"
        :max-time="maxTime"
        @update:current-time="updateCurrentTime"
        @update:trail-length="updateTrailLength"
        @update:speed="updateSpeed"
      />
    </div>
  </ComponentDemo>
</template>

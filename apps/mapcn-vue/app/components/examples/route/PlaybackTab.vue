<script setup lang="ts">
  import {
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreRoute,
    VMap,
    VMarker,
  } from '@geoql/v-maplibre';

  const {
    mapStyle,
    mapOptions,
    mapLoaded,
    routeLoading,
    startLocation,
    endLocation,
    routeCoordinates,
    currentPosition,
    legendItems,
    progressPath,
    handleMapLoad,
    controlsProps,
    controlsHandlers,
  } = useRoutePlayback();
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap
        :key="mapStyle"
        :options="mapOptions"
        class="size-full"
        @loaded="handleMapLoad"
      >
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="['playback-route-full', 'playback-route-progress']"
          position="bottom-left"
          type="category"
          title="Trip Playback"
          :items="legendItems"
          :interactive="false"
        />

        <template v-if="mapLoaded && routeCoordinates.length > 0">
          <VLayerMaplibreRoute
            id="playback-route-full"
            :coordinates="routeCoordinates"
            color="#94a3b8"
            :width="6"
            :opacity="0.5"
          />

          <VLayerMaplibreRoute
            v-if="progressPath.length > 1"
            id="playback-route-progress"
            :coordinates="progressPath"
            color="#3b82f6"
            :width="6"
          />
        </template>

        <VMarker
          :coordinates="currentPosition"
          :options="{ color: '#3b82f6' }"
        />

        <VMarker
          :coordinates="startLocation.coordinates"
          :options="{ color: '#22c55e' }"
        />

        <VMarker
          :coordinates="endLocation.coordinates"
          :options="{ color: '#ef4444' }"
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

    <!-- Loading overlay -->
    <ExamplesRouteLoadingOverlay v-if="routeLoading" />

    <!-- Playback controls overlay -->
    <ExamplesRoutePlaybackControls
      v-bind="controlsProps"
      v-on="controlsHandlers"
    />
  </div>
</template>

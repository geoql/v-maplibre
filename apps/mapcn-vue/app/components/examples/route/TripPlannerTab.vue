<script setup lang="ts">
  import {
    VMap,
    VMarker,
    VLayerMaplibreRoute,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { wrapMarkerRef } from '~/composables/use-route-utils';

  const {
    mapStyle,
    tripPlannerMapOptions,
    highlights,
    tripRouteCoordinates,
    tripLoading,
    tripError,
    onMapLoaded,
    retry,
    legendItems,
    panelProps,
    panelHandlers,
  } = useRouteTripPlanner();
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap
        :key="`tripplanner-${mapStyle}`"
        :options="tripPlannerMapOptions"
        class="size-full"
        @loaded="onMapLoaded"
      >
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="['trip-route']"
          position="bottom-left"
          type="category"
          title="Trip Planner"
          :items="legendItems"
          :interactive="false"
        />

        <VLayerMaplibreRoute
          id="trip-route"
          :coordinates="tripRouteCoordinates"
          color="#6366f1"
          :width="4"
          :opacity="0.85"
          line-cap="round"
          line-join="round"
        />

        <VMarker
          v-for="(highlight, index) in highlights"
          :key="`highlight-${index}`"
          :coordinates="highlight.coordinates"
        >
          <template #markers="{ setRef }">
            <div
              :ref="wrapMarkerRef(setRef)"
              class="flex size-6 items-center justify-center rounded-full border-2 border-white bg-primary shadow-lg"
            >
              <div class="size-2 rounded-full bg-white"></div>
            </div>
          </template>
        </VMarker>
      </VMap>
      <template #fallback>
        <div class="size-full bg-muted animate-pulse"></div>
      </template>
    </ClientOnly>

    <!-- The map stays mounted while the itinerary loads — the loader is an
         overlay, not a replacement, so the canvas is never missing. -->
    <ExamplesRouteTripOverlays
      :loading="tripLoading"
      :error="tripError"
      @retry="retry"
    />

    <!-- Trip info overlay -->
    <ExamplesRouteTripPanel v-bind="panelProps" v-on="panelHandlers" />
  </div>
</template>

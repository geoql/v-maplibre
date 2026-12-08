<script setup lang="ts">
  import {
    VMap,
    VMarker,
    VLayerMaplibreRoute,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';

  const {
    mapStyle,
    multiStopMapOptions,
    stops,
    multiStopRouteCoordinates,
    markerOptions,
    onMapLoaded,
    handleStopDrag,
    getMarkerClass,
    legendItems,
    panelProps,
    panelHandlers,
  } = useRouteMultiStop();
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap
        :key="`multistop-${mapStyle}`"
        :options="multiStopMapOptions"
        class="size-full"
        @loaded="onMapLoaded"
      >
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="['multistop-route']"
          position="bottom-left"
          type="category"
          title="Multi-Stop Route"
          :items="legendItems"
          :interactive="false"
        />

        <VLayerMaplibreRoute
          v-if="multiStopRouteCoordinates.length > 0"
          id="multistop-route"
          :coordinates="multiStopRouteCoordinates"
          color="#6366f1"
          :width="5"
          :opacity="0.9"
          line-cap="round"
          line-join="round"
        />

        <VMarker
          v-for="(stop, index) in stops"
          :key="`stop-${index}`"
          :coordinates="stop.coordinates"
          :options="markerOptions"
          @update:coordinates="
            (coords: [number, number]) => handleStopDrag(index, coords)
          "
        >
          <template #markers="{ setRef }">
            <ExamplesRouteStopMarker
              :set-ref="setRef"
              :index="index"
              :stop="stop"
              :marker-class="getMarkerClass"
            />
          </template>
        </VMarker>
      </VMap>
    </ClientOnly>

    <!-- Trip Summary overlay - collapsible -->
    <ExamplesRouteSummaryPanel v-bind="panelProps" v-on="panelHandlers" />
  </div>
</template>

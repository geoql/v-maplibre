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
    rotterdam,
    amsterdam,
    planningMapOptions,
    routeOptions,
    selectedRouteIndex,
    onMapLoaded,
    selectRoute,
    getRouteColor,
    getRouteOpacity,
    legendItems,
    panelProps,
    panelHandlers,
  } = useRoutePlanning();
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap
        :key="`planning-${mapStyle}`"
        :options="planningMapOptions"
        class="size-full"
        @loaded="onMapLoaded"
      >
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="['planning-route-selected']"
          position="bottom-left"
          type="category"
          title="Route Planning"
          :items="legendItems"
          :interactive="false"
        />

        <VLayerMaplibreRoute
          v-for="(route, index) in routeOptions"
          :id="`planning-route-alt-${index}`"
          :key="`route-alt-${index}`"
          :coordinates="route.coordinates"
          :color="getRouteColor(index)"
          :width="4"
          :opacity="getRouteOpacity(index)"
          line-cap="round"
          line-join="round"
          @click="selectRoute(index)"
        />

        <VLayerMaplibreRoute
          v-if="routeOptions[selectedRouteIndex]"
          id="planning-route-selected"
          :coordinates="routeOptions[selectedRouteIndex]?.coordinates ?? []"
          color="#6366f1"
          :width="5"
          :opacity="1"
          line-cap="round"
          line-join="round"
        />

        <VMarker :coordinates="rotterdam.coordinates">
          <template #markers="{ setRef }">
            <ExamplesRouteOriginMarker :set-ref="setRef" />
          </template>
        </VMarker>

        <VMarker :coordinates="amsterdam.coordinates">
          <template #markers="{ setRef }">
            <ExamplesRouteDestinationMarker :set-ref="setRef" />
          </template>
        </VMarker>
      </VMap>
    </ClientOnly>

    <!-- Collapsible route options panel -->
    <ExamplesRouteOptionsPanel v-bind="panelProps" v-on="panelHandlers" />
  </div>
</template>

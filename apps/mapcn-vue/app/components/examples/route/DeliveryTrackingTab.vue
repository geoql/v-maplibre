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
    store,
    home,
    deliveryMapOptions,
    deliveryRouteCoordinates,
    deliveryRouteInfo,
    truckPosition,
    onMapLoaded,
    legendItems,
    panelProps,
    panelHandlers,
  } = useRouteDeliveryTracking();
</script>

<template>
  <div class="relative size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap
        :key="`delivery-${mapStyle}`"
        :options="deliveryMapOptions"
        class="size-full"
        @loaded="onMapLoaded"
      >
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="['delivery-route']"
          position="bottom-left"
          type="category"
          title="Delivery Tracking"
          :items="legendItems"
          :interactive="false"
        />

        <VLayerMaplibreRoute
          v-if="deliveryRouteCoordinates.length > 0"
          id="delivery-route"
          :coordinates="deliveryRouteCoordinates"
          color="#3b82f6"
          :width="4"
          :opacity="0.9"
          line-cap="round"
          line-join="round"
        />

        <VMarker :coordinates="store.coordinates">
          <template #markers="{ setRef }">
            <ExamplesRouteEndpointPin
              :set-ref="setRef"
              label="Store"
              icon="maki:shop"
              circle-class="flex size-8 items-center justify-center rounded-full border-2 border-white bg-success shadow-lg"
            />
          </template>
        </VMarker>

        <VMarker v-if="truckPosition" :coordinates="truckPosition">
          <template #markers="{ setRef }">
            <ExamplesRouteTruckMarker
              :set-ref="setRef"
              :route-info="deliveryRouteInfo"
            />
          </template>
        </VMarker>

        <VMarker :coordinates="home.coordinates">
          <template #markers="{ setRef }">
            <ExamplesRouteEndpointPin
              :set-ref="setRef"
              label="Home"
              icon="maki:home"
              circle-class="flex size-8 items-center justify-center rounded-full border-2 border-white bg-primary shadow-lg"
            />
          </template>
        </VMarker>
      </VMap>
    </ClientOnly>

    <!-- Delivery info overlay -->
    <ExamplesRouteDeliveryPanel v-bind="panelProps" v-on="panelHandlers" />
  </div>
</template>

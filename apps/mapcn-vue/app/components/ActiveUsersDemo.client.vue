<script setup lang="ts">
  import { VMap, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';

  const {
    isHeadlessScanner,
    mapStyle,
    mapOptions,
    usersData,
    pulseScale,
    hoveredCity,
    handleHover,
    getPosition,
    getRadius,
    getFillColor,
    getPulseColor,
  } = useActiveUsersDemo();
</script>

<template>
  <div
    v-if="isHeadlessScanner"
    class="flex size-full items-center justify-center bg-muted font-mono text-xs text-muted-foreground"
  >
    Active users demo
  </div>
  <div v-else class="size-full">
    <VMap :key="mapStyle" :options="mapOptions" class="size-full">
      <VLayerDeckglScatterplot
        id="active-users-pulse"
        :data="usersData"
        :get-position="getPosition"
        :get-radius="getRadius"
        :get-fill-color="getPulseColor"
        :radius-scale="pulseScale"
        radius-units="pixels"
        :radius-min-pixels="4"
        :radius-max-pixels="24"
        :opacity="0.4"
        :pickable="false"
        :stroked="false"
        :filled="true"
        :antialiasing="true"
      />
      <VLayerDeckglScatterplot
        id="active-users-solid"
        :data="usersData"
        :get-position="getPosition"
        :get-radius="getRadius"
        :get-fill-color="getFillColor"
        :radius-scale="1"
        radius-units="pixels"
        :radius-min-pixels="4"
        :radius-max-pixels="12"
        :opacity="0.9"
        :pickable="true"
        :stroked="true"
        :get-line-color="[64, 168, 247, 255]"
        :line-width-min-pixels="1"
        :filled="true"
        :antialiasing="true"
        @hover="handleHover"
      />
      <ActiveUsersDemoPopup v-if="hoveredCity" :city="hoveredCity" />
      <VControlScale position="bottom-left" />
    </VMap>
  </div>
</template>

<style scoped>
  #active-users-map {
    width: 100%;
    height: 100%;
  }
</style>

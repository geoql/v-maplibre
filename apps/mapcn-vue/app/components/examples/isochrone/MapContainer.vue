<script setup lang="ts">
  import {
    VControlLayer,
    VControlLegend,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreIsochrone,
    VMap,
    VMarker,
  } from '@geoql/v-maplibre';
  import type {
    IsochroneMapContainerEmits,
    IsochroneMapContainerProps,
    IsochroneMarkerDragEndEvent,
  } from '~/types/isochrone';

  defineProps<IsochroneMapContainerProps>();
  const emit = defineEmits<IsochroneMapContainerEmits>();

  function handleDragEnd(event: IsochroneMarkerDragEndEvent): void {
    emit('markerDragEnd', event);
  }
</script>

<template>
  <VMap
    :key="mapKey"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />

    <VLayerMaplibreIsochrone
      v-if="mapLoaded && isochroneData"
      id="isochrone"
      :data="isochroneData"
      :fill-opacity="0.85"
      :line-width="0"
      :line-opacity="0"
      :reverse-order="false"
    />

    <VMarker
      :coordinates="originPoint"
      :options="{ draggable: true, color: '#ef4444' }"
      @dragend="handleDragEnd"
    />

    <VControlLegend
      :layer-ids="['isochrone-fill', 'isochrone-line']"
      type="category"
      :items="legendItems"
      :title="legendTitle"
      position="bottom-left"
      :interactive="false"
    />

    <VControlLayer
      layer-id="isochrone-fill"
      title="Isochrone Opacity"
      position="bottom-right"
      :visible="true"
      :opacity="0.85"
    />
  </VMap>
</template>

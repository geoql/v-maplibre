<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreCluster,
    VControlNavigation,
    VControlScale,
    VControlLegend,
    VPopup,
  } from '@geoql/v-maplibre';
  import type {
    ClusterMapContainerEmits,
    ClusterMapContainerProps,
  } from '~/types/cluster';

  defineProps<ClusterMapContainerProps>();

  const emit = defineEmits<ClusterMapContainerEmits>();

  const { mapStyle, mapOptions, legendItems, clusterTextPaint } =
    useClusterMapContainer();
</script>

<template>
  <div class="size-full min-w-0 overflow-hidden">
    <ClientOnly>
      <VMap
        :key="mapStyle"
        :options="mapOptions"
        class="size-full"
        @loaded="emit('loaded', $event)"
      >
        <VControlNavigation position="top-right" />
        <VControlScale position="bottom-left" />
        <VControlLegend
          :layer-ids="['clusters']"
          position="bottom-left"
          type="category"
          title="Cluster Size"
          :items="legendItems"
          :interactive="false"
        />
        <VLayerMaplibreCluster
          source-id="cluster-source"
          base-layer-id="clusters"
          :source="{ type: 'geojson', data: pointsData }"
          :cluster-paint="{
            colors: ['#10b981', '#059669', '#047857'],
            radii: [15, 22, 30],
            breakpoints: [10, 50],
          }"
          :unclustered-paint="{
            color: '#10b981',
            radius: 5,
          }"
          :text-paint="clusterTextPaint"
          @cluster-click="emit('clusterClick', $event)"
          @point-click="emit('pointClick', $event)"
        />
        <VPopup
          v-if="showPopup && popupContent"
          :key="`popup-${popupContent.id}`"
          :coordinates="popupCoordinates"
          :options="{ closeButton: false, closeOnClick: false }"
          @close="emit('closePopup')"
        >
          <ExamplesClusterPopupCard
            :point-id="popupContent.id"
            :coordinates="popupCoordinates as [number, number]"
          />
        </VPopup>
      </VMap>
    </ClientOnly>
  </div>
</template>

<style>
  .maplibregl-popup-content {
    background: transparent !important;
    padding: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  .maplibregl-popup-tip {
    display: none !important;
  }

  .maplibregl-popup-close-button {
    display: none !important;
  }
</style>

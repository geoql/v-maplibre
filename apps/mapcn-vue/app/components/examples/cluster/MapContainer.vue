<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreCluster,
    VControlNavigation,
    VControlScale,
    VControlLegend,
    VPopup,
  } from '@geoql/v-maplibre';
  import type { CategoryLegendItem } from '@geoql/v-maplibre';
  import type {
    ClusterMapContainerEmits,
    ClusterMapContainerProps,
  } from '~/types/cluster';

  defineProps<ClusterMapContainerProps>();

  const emit = defineEmits<ClusterMapContainerEmits>();

  const mapId = useId();
  const { mapStyle } = useMapStyle();

  // The maps.guru style only ships the Noto Sans family, and its glyph server
  // (https://tiles.maps.guru/fonts/{fontstack}/{range}.pbf) only serves those
  // stacks. The layer wrapper's Mapbox default ("DIN Offc Pro Medium",
  // "Arial Unicode MS Bold") 404s against it, so the cluster count labels
  // never render. Keep this in sync with the fonts the style's own symbol
  // layers use.
  //
  // The whole text-paint object is passed: the wrapper's prop default is
  // REPLACED (not merged) by a partial object, which would leave the text
  // colour and size undefined.
  const CLUSTER_TEXT_PAINT = {
    color: '#ffffff',
    font: ['Noto Sans Medium'],
    size: 12,
  };

  const mapOptions = computed(() => ({
    container: `cluster-example-${mapId}`,
    style: mapStyle.value,
    center: [-74.006, 40.7128] as [number, number],
    zoom: 10,
  }));

  const legendItems: CategoryLegendItem[] = [
    { value: 'small', label: '1–10 points', color: '#10b981' },
    { value: 'medium', label: '11–50 points', color: '#059669' },
    { value: 'large', label: '50+ points', color: '#047857' },
    { value: 'single', label: 'Single point', color: '#10b981' },
  ];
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
          :text-paint="CLUSTER_TEXT_PAINT"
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
          <div
            class="min-w-48 rounded-xl border border-border bg-popover/95 px-4 py-3 shadow-lg backdrop-blur-md"
          >
            <div class="flex items-center gap-3">
              <div
                class="flex size-8 items-center justify-center rounded-full bg-success/15"
              >
                <div class="size-2.5 rounded-full bg-success"></div>
              </div>
              <div class="flex-1">
                <p class="text-sm font-medium text-popover-foreground">
                  Point #{{ popupContent.id }}
                </p>
                <p class="text-xs text-muted-foreground">
                  {{ (popupCoordinates as [number, number])[1].toFixed(4) }}°,
                  {{ (popupCoordinates as [number, number])[0].toFixed(4) }}°
                </p>
              </div>
            </div>
          </div>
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

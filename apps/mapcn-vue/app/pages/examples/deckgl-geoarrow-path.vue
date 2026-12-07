<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowPath } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow LineStrings (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'Three famous travel routes rendered from a GeoArrow IPC file with VLayerDeckglGeoArrowPath. LineStrings are encoded as flat coordinate arrays.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow LineStrings',
    description: 'Famous travel routes from a GeoArrow IPC file.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [30, 20] as [number, number],
    zoom: 1.5,
    pitch: 0,
    bearing: 0,
  }));

  const {
    table,
    loading,
    error,
    widthScale,
    opacity,
    setWidthScale,
    setOpacity,
    codeExample,
  } = useGeoarrowPathExample();
</script>

<template>
  <ComponentDemo
    title="GeoArrow LineStrings (deck.gl-geoarrow)"
    description="Three famous travel routes rendered from a GeoArrow IPC file with VLayerDeckglGeoArrowPath. LineStrings are encoded as flat coordinate arrays."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />

          <VLayerDeckglGeoArrowPath
            id="geoarrow-routes"
            :data="table"
            :get-color="[72, 209, 204, 220]"
            :get-width="3"
            width-units="pixels"
            :width-scale="widthScale[0]"
            :width-min-pixels="2"
            :opacity="(opacity[0] ?? 200) / 255"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowRoutePanel
        :table="table"
        :loading="loading"
        :error="error"
        :width-scale="widthScale"
        :opacity="opacity"
        @update:width-scale="setWidthScale"
        @update:opacity="setOpacity"
      />
    </div>
  </ComponentDemo>
</template>

<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowPath } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow MultiLineStrings (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'Country boundary lines from a GeoArrow IPC file rendered with VLayerDeckglGeoArrowPath. The MultiLineString geometry is encoded as a list of coordinate rings.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow MultiLineStrings',
    description: 'Country boundary lines from a GeoArrow IPC file.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `geoarrow-example-${mapId}`,
    style: mapStyle.value,
    center: [10, 30] as [number, number],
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
  } = useGeoarrowLinestringExample();
</script>

<template>
  <ComponentDemo
    title="GeoArrow MultiLineStrings (deck.gl-geoarrow)"
    description="Country boundary rings from a GeoArrow IPC file. Each country's border is encoded as a MultiLineString (a list of coordinate rings) and streamed directly to the GPU."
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
            id="geoarrow-bounds"
            :data="table"
            :get-color="[200, 220, 255, 255]"
            :get-width="2"
            width-units="pixels"
            :width-scale="widthScale[0]"
            :width-min-pixels="1"
            :opacity="(opacity[0] ?? 180) / 255"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowMultiLinePanel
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

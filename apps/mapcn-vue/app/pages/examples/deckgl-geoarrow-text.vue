<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglGeoArrowText } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'GeoArrow Text Labels (deck.gl-geoarrow) - mapcn-vue Examples',
    description:
      'City name labels from a GeoArrow IPC file with a text column rendered via VLayerDeckglGeoArrowText. The geometry is Point (struct x/y) and the name column provides the label text.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoArrow Text Labels',
    description: 'City name labels from a GeoArrow IPC file.',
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

  const { table, loading, error, fontSize, getText, setFontSize, codeExample } =
    useGeoarrowTextExample();
</script>

<template>
  <ComponentDemo
    title="GeoArrow Text Labels (deck.gl-geoarrow)"
    description="City name labels rendered from a GeoArrow IPC file. The geometry column is a Point (struct x/y) and the name column provides label text."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />

          <VLayerDeckglGeoArrowText
            id="geoarrow-text"
            :data="table"
            :get-text="getText"
            :get-size="fontSize[0]"
            size-units="pixels"
            :get-color="[200, 220, 255, 255]"
            font-family="sans-serif"
          />
        </VMap>
      </ClientOnly>

      <ExamplesGeoarrowTextPanel
        :table="table"
        :loading="loading"
        :error="error"
        :font-size="fontSize"
        @update:font-size="setFontSize"
      />
    </div>
  </ComponentDemo>
</template>

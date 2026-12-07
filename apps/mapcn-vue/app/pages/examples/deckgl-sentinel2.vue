<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerMultiCog } from '@geoql/v-maplibre/geotiff';

  usePageGeo({
    title: 'Sentinel-2 Multi-Band - mapcn-vue Examples',
    description:
      'Sentinel-2 multi-band compositing from separate COGs at different native resolutions. True Color, False Color, and SWIR presets rendered entirely client-side.',
  });

  defineOgImage('SiteDoc', {
    title: 'Sentinel-2 Multi-Band',
    description:
      'Multi-band composite Sentinel-2 imagery rendered with deck.gl-raster MultiCOGLayer.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const {
    scenes,
    presets,
    sceneId,
    presetId,
    currentScene,
    sources,
    composite,
    renderPipeline,
    onMapLoaded,
    codeExample,
  } = useSentinel2Example();

  const mapOptions = computed(() => ({
    container: `sentinel2-example-${mapId}`,
    style: mapStyle.value,
    center: currentScene.value.center,
    zoom: currentScene.value.zoom,
    minZoom: 6,
  }));
</script>

<template>
  <ComponentDemo
    title="Sentinel-2 Multi-Band"
    description="Sentinel-2 multi-band compositing from separate COGs at different native resolutions. Pixels are sampled per-band and composited on the GPU — no preprocessing, no server."
    :code="codeExample"
    registry="map-deckgl-raster"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onMapLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerMultiCog
            id="sentinel2"
            :sources="sources"
            :composite="composite"
            :render-pipeline="renderPipeline"
          />
        </VMap>
      </ClientOnly>

      <ExamplesSentinel2Panel
        :scenes="scenes"
        :presets="presets"
        :scene-id="sceneId"
        :preset-id="presetId"
        @update:scene-id="sceneId = $event"
        @update:preset-id="presetId = $event"
      />
    </div>
  </ComponentDemo>
</template>

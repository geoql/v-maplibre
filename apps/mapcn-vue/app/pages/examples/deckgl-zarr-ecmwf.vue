<script setup lang="ts">
  /**
   * Minimal ECMWF GeoZarr example using VLayerZarr.
   *
   * Renders a single time slice of the ECMWF Open Data temperature dataset.
   * For animated time/level scrubbing + colormap controls, see the upstream
   * dynamical-zarr-ecmwf demo at
   * https://github.com/developmentseed/deck.gl-raster/blob/main/examples/dynamical-zarr-ecmwf/src/App.tsx
   */
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerZarr } from '@geoql/v-maplibre/geotiff';
  import type { Map } from 'maplibre-gl';

  usePageGeo({
    title: 'ECMWF GeoZarr - mapcn-vue Examples',
    description:
      'Render ECMWF Open Data GeoZarr temperature with deck.gl-raster ZarrLayer + zarrita. Single time slice, GPU-rendered.',
  });

  defineOgImage('SiteDoc', {
    title: 'ECMWF GeoZarr',
    description:
      'GeoZarr temperature dataset rendered with deck.gl-raster ZarrLayer.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapInstance = shallowRef<Map | null>(null);

  const onMapLoaded = (map: Map) => {
    mapInstance.value = map;
  };

  const mapOptions = computed(() => ({
    container: `zarr-ecmwf-example-${mapId}`,
    style: mapStyle.value,
    center: [0, 30] as [number, number],
    zoom: 1.5,
    minZoom: 0,
  }));

  const {
    loading,
    error,
    zarrNode,
    initTimeIdx,
    initTimeCount,
    ecmwfGeozarrAttrs,
    selection,
    getTileData,
    renderTile,
    codeExample,
  } = useZarrEcmwfExample();
</script>

<template>
  <ComponentDemo
    title="ECMWF GeoZarr"
    description="GeoZarr temperature dataset (ECMWF Open Data) rendered with deck.gl-raster ZarrLayer + zarrita. Single time slice, grayscale rescale -60–40 °C. The full animated 4D version with colormap controls is documented upstream."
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
          <VLayerZarr
            v-if="zarrNode"
            id="ecmwf"
            :node="zarrNode"
            :selection="selection"
            :metadata="ecmwfGeozarrAttrs"
            :get-tile-data="getTileData"
            :render-tile="renderTile"
            :opacity="0.8"
          />
        </VMap>
      </ClientOnly>

      <ExamplesZarrEcmwfPanel
        :loading="loading"
        :error="error"
        :init-time-count="initTimeCount"
        :init-time-idx="initTimeIdx"
        @update:init-time-idx="initTimeIdx = $event"
      />
    </div>
  </ComponentDemo>
</template>

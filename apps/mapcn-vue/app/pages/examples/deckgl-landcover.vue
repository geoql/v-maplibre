<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerCog } from '@geoql/v-maplibre/geotiff';
  import type { CategoryLegendItem } from '@geoql/v-maplibre';
  import type { Map } from 'maplibre-gl';
  import type { LandcoverLoadOptions } from '~/types/deckgl-landcover';

  usePageGeo({
    title: 'Land Cover COG - mapcn-vue Examples',
    description:
      'Render NLCD Land Cover classification data with automatic colormap visualization.',
  });

  defineOgImage('SiteDoc', {
    title: 'Land Cover COG',
    description:
      'Render NLCD Land Cover classification data with automatic colormap visualization.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapInstance = shallowRef<Map | null>(null);

  const onMapLoaded = (map: Map) => {
    mapInstance.value = map;
  };

  const mapOptions = computed(() => ({
    container: `landcover-example-${mapId}`,
    style: mapStyle.value,
    center: [-98.5, 39.8] as [number, number],
    zoom: 4,
  }));

  const handleGeotiffLoad = (_tiff: unknown, options: LandcoverLoadOptions) => {
    console.log(
      '[Land Cover Example] COG loaded, bounds:',
      options.geographicBounds,
    );
  };

  const { cogUrl, mapLegendItems, codeExample } = useDeckglLandcoverExample();
</script>

<template>
  <ComponentDemo
    title="Land Cover COG"
    description="Visualize NLCD Land Cover classification data with automatic colormap rendering. A 1.3GB dataset streamed efficiently via COG tiling."
    :code="codeExample"
    registry="map-deckgl-raster"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onMapLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerCog
            id="landcover-layer"
            :geotiff="cogUrl"
            @geotiff-load="handleGeotiffLoad"
          />
          <VControlLegend
            :layer-ids="['landcover-layer']"
            position="bottom-left"
            type="category"
            title="Land Cover Classes"
            :items="mapLegendItems"
            :interactive="false"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

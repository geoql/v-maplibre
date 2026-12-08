<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreRaster,
    VControlNavigation,
    VControlScale,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Raster Layer - mapcn-vue Examples',
    description: 'Display raster tile layers on the map.',
  });

  defineOgImage('SiteDoc', {
    title: 'Raster Layer',
    description: 'Display raster tile layers on the map.',
    category: 'MapLibre',
  });

  const { mapStyle } = useMapStyle();
  const { satelliteTiles } = useMapsguruTiles();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `raster-example-${mapId}`,
    style: mapStyle.value,
    center: [0, 20] as [number, number],
    zoom: 2,
  }));

  // Raster source configuration — maps.guru satellite raster tiles.
  //
  // NOT tile.openstreetmap.org: the OSM tile usage policy (§3.1) requires a
  // valid HTTP Referer from web pages and forbids a Referrer-Policy that
  // suppresses it, so OSM answers those requests with a 403 "Access blocked"
  // page. maps.guru serves the same imagery class from its own tile service
  // and is already the basemap provider for this site.
  const rasterSource = {
    type: 'raster' as const,
    tiles: [satelliteTiles],
    tileSize: 256,
    maxzoom: MAPSGURU_SATELLITE_MAX_ZOOM,
    attribution: MAPSGURU_SATELLITE_ATTRIBUTION,
  };

  // Raster layer configuration
  const rasterLayer = {
    id: 'satellite-raster',
    type: 'raster' as const,
    source: 'satellite-source',
    paint: {
      'raster-opacity': 0.7,
    },
  };

  const { codeExample } = useMaplibreRasterExample();
</script>

<template>
  <ComponentDemo
    title="Raster Layer"
    description="Display raster tile layers from a permitted raster tile server — maps.guru satellite imagery."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerMaplibreRaster
            source-id="satellite-source"
            layer-id="satellite-raster"
            :source="rasterSource"
            :layer="rasterLayer"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

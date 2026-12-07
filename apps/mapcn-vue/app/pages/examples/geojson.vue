<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreGeojson,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'GeoJSON Layer - mapcn-vue Examples',
    description: 'Render GeoJSON data on the map.',
  });

  defineOgImage('SiteDoc', {
    title: 'GeoJSON Layer',
    description: 'Render GeoJSON data on the map.',
    category: 'Examples',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `geojson-example-${mapId}`,
    style: mapStyle.value,
    center: [-74.006, 40.7128] as [number, number],
    zoom: 11,
  }));

  const { geojsonData, legendItems, codeExample } = useGeojsonExample();
</script>

<template>
  <ComponentDemo
    title="GeoJSON Layer"
    description="Render GeoJSON polygons and lines on the map."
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
          <VControlLegend
            :layer-ids="['geojson-fill', 'geojson-line']"
            position="bottom-left"
            type="category"
            title="GeoJSON Features"
            :items="legendItems"
            :interactive="false"
          />
          <VLayerMaplibreGeojson
            source-id="geojson-source"
            layer-id="geojson-fill"
            :source="{ type: 'geojson', data: geojsonData }"
            :layer="{
              id: 'geojson-fill',
              type: 'fill',
              source: 'geojson-source',
              paint: {
                'fill-color': '#10b981',
                'fill-opacity': 0.5,
              },
            }"
          />
          <VLayerMaplibreGeojson
            source-id="geojson-line-source"
            layer-id="geojson-line"
            :source="{ type: 'geojson', data: geojsonData }"
            :layer="{
              id: 'geojson-line',
              type: 'line',
              source: 'geojson-line-source',
              paint: {
                'line-color': '#10b981',
                'line-width': 3,
              },
            }"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

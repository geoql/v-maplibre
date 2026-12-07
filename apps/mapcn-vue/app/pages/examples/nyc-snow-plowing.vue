<script setup lang="ts">
  import {
    VMap,
    VLayerMaplibreCustom,
    VLayerMaplibreGeojson,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { MaplibreSnowLayer } from '@geoql/maplibre-gl-snow';
  import type { Map as MaplibreMap } from 'maplibre-gl';
  import type { NYCBorough } from '~/types/nyc-snow';
  import { PLOW_STATUS_LEGEND, SNOW_PRIORITY_LEGEND } from '~/types/nyc-snow';

  usePageGeo({
    title: 'NYC Snow Plowing - mapcn-vue Examples',
    description:
      '3D visualization of snow accumulation on NYC streets using DSNY data.',
  });

  defineOgImage('SiteDoc', {
    title: 'NYC Snow Plowing',
    description:
      '3D visualization of snow accumulation on NYC streets using DSNY data.',
    category: 'Examples',
  });

  const mapId = useId();
  const { mapStyle, cartoLightStyle, cartoDarkStyle } = useMapStyle();

  const {
    borough,
    snowfallRate,
    loading,
    error,
    boroughInfo,
    snowGeoJson,
    streetCount,
    totalSnow24h,
    changeBorough,
  } = useNYCSnow();

  const mapOptions = computed(() => ({
    container: `nyc-snow-${mapId}`,
    style: mapStyle.value,
    center: boroughInfo.value.center,
    zoom: boroughInfo.value.zoom,
    pitch: 55,
    bearing: -17,
  }));

  // shallowRef: both are class instances — `ref()` would unwrap their types
  // into plain object shapes and break the MapLibreMap/MaplibreSnowLayer
  // types expected by useSnowLayerSync.
  const mapRef = shallowRef<MaplibreMap | null>(null);
  const snowLayer = shallowRef<MaplibreSnowLayer | null>(null);
  const { start: startSnowSync, stop: stopSnowSync } = useSnowLayerSync(
    mapRef,
    snowLayer,
  );
  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
    const layer = new MaplibreSnowLayer({
      intensity: snowfallRate.value / 4,
      opacity: 0.75,
      direction: [0, 30],
      fog: true,
      fogOpacity: 0.04,
    });
    // VLayerMaplibreCustom adds it to the map and removes it on unmount.
    snowLayer.value = layer;
    startSnowSync();
  }
  onUnmounted(stopSnowSync);

  function handleBoroughUpdate(newBorough: NYCBorough): void {
    changeBorough(newBorough);
    if (mapRef.value) {
      const info = boroughInfo.value;
      mapRef.value.flyTo({
        center: info.center,
        zoom: info.zoom,
        duration: 1500,
      });
    }
  }

  function handleSnowfallUpdate(rate: number): void {
    snowfallRate.value = rate;
    snowLayer.value?.setIntensity(rate / 4);
  }

  const snowSource = computed(() => ({
    type: 'geojson' as const,
    data: snowGeoJson.value,
  }));

  const extrusionLayer = computed(() => ({
    id: 'snow-extrusion',
    type: 'fill-extrusion' as const,
    source: 'snow-streets',
    paint: {
      'fill-extrusion-color': ['get', 'plowColor'] as unknown as string,
      'fill-extrusion-height': [
        '+',
        1,
        ['*', ['get', 'snowDepth'], 0.6],
      ] as unknown as number,
      'fill-extrusion-base': 0,
      'fill-extrusion-opacity': 0.85,
    },
  }));

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';

  const codeExample = `${SCRIPT_START}
                  import { VMap, VLayerMaplibreCustom, VLayerMaplibreGeojson, VControlNavigation } from '@geoql/v-maplibre';
                  import { MaplibreSnowLayer } from '@geoql/maplibre-gl-snow';
                  const { snowGeoJson, snowfallRate } = useNYCSnow();
                  const colorMode = useColorMode();
                  const mapOptions = computed(() => ({
                    style:
                      colorMode.value === 'dark'
                        ? '${cartoDarkStyle}'
                        : '${cartoLightStyle}',
                    center: [-73.98, 40.758],
                    zoom: 13,
                    pitch: 55,
                    bearing: -17,
                  }));
                  // A MapLibre custom layer. Keep it out of ref(): MapLibre uses the object itself.
                  const snow = new MaplibreSnowLayer({
                    intensity: snowfallRate.value / 4,
                    fog: true,
                  });
                ${SCRIPT_END}

                <template>
                  <VMap :options="mapOptions" class="h-full w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerMaplibreCustom :layer="snow" />
                    <VLayerMaplibreGeojson
                      source-id="snow-streets"
                      layer-id="snow-extrusion"
                      :source="{ type: 'geojson', data: snowGeoJson }"
                      :layer="{
                        id: 'snow-extrusion',
                        type: 'fill-extrusion',
                        source: 'snow-streets',
                        paint: {
                          'fill-extrusion-color': ['get', 'plowColor'],
                          'fill-extrusion-height': ['+', 1, ['*', ['get', 'snowDepth'], 0.6]],
                          'fill-extrusion-base': 0,
                          'fill-extrusion-opacity': 0.85,
                        },
                      }"
                    />
                  </VMap>
                </template>`;
</script>

<template>
  <ComponentDemo
    title="NYC Snow Plowing"
    description="3D visualization of snow accumulation on NYC streets. Fetches real DSNY street geometry from NYC Open Data, simulates plow status and snow depth."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden bg-black">
      <ClientOnly>
        <VMap
          :key="`snow-${borough}`"
          :options="mapOptions"
          class="size-full"
          @loaded="handleMapLoad"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerMaplibreCustom
            v-if="snowLayer"
            :layer="snowLayer"
            before="snow-extrusion"
          />
          <VLayerMaplibreGeojson
            source-id="snow-streets"
            layer-id="snow-extrusion"
            :source="snowSource"
            :layer="extrusionLayer"
          />
          <VControlLegend
            :layer-ids="['snow-extrusion']"
            position="bottom-left"
            type="gradient"
            title="Plow Status"
            :items="[PLOW_STATUS_LEGEND]"
            :interactive="false"
          />
          <VControlLegend
            :layer-ids="['snow-extrusion']"
            position="bottom-left"
            type="category"
            title="Snow Priority"
            :items="SNOW_PRIORITY_LEGEND"
            :interactive="false"
          />
        </VMap>
        <template #fallback>
          <div class="size-full bg-black"></div>
        </template>
      </ClientOnly>

      <MapPanel title="NYC Snow Plowing">
        <ExamplesNycSnowControlPanel
          :borough="borough"
          :snowfall-rate="snowfallRate"
          :street-count="streetCount"
          :total-snow24h="totalSnow24h"
          :loading="loading"
          :error="error"
          @update:borough="handleBoroughUpdate"
          @update:snowfall-rate="handleSnowfallUpdate"
        />

        <div
          v-if="loading"
          class="absolute inset-0 flex items-center justify-center rounded-lg bg-background/80"
        >
          <div class="flex items-center gap-2 text-sm">
            <Icon name="lucide:loader-2" class="size-4 animate-spin" />
            <span>Loading...</span>
          </div>
        </div>
      </MapPanel>

      <div
        class="absolute bottom-4 right-4 text-xs text-muted-foreground bg-background/70 px-2 py-1 rounded"
      >
        Data: NYC Open Data (DSNY)
      </div>
    </div>
  </ComponentDemo>
</template>

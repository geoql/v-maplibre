import type { Map as MaplibreMap } from 'maplibre-gl';
import { MaplibreSnowLayer } from '@geoql/maplibre-gl-snow';
import type { NYCBorough } from '~/types/nyc-snow';
import { PLOW_STATUS_LEGEND, SNOW_PRIORITY_LEGEND } from '~/types/nyc-snow';

export function useNycSnowPlowingExample() {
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

  const panelProps = computed(() => ({
    borough: borough.value,
    snowfallRate: snowfallRate.value,
    streetCount: streetCount.value,
    totalSnow24h: totalSnow24h.value,
    loading: loading.value,
    error: error.value,
  }));

  const panelHandlers = {
    'update:borough': handleBoroughUpdate,
    'update:snowfallRate': handleSnowfallUpdate,
  };

  const codeExample = `<script setup lang="ts">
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
                </script>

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

  return {
    borough,
    mapOptions,
    snowLayer,
    snowSource,
    extrusionLayer,
    handleMapLoad,
    panelProps,
    panelHandlers,
    plowStatusLegend: PLOW_STATUS_LEGEND,
    snowPriorityLegend: SNOW_PRIORITY_LEGEND,
    codeExample,
  };
}

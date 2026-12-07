<script setup lang="ts">
  import { VMap, VControlScale, VLayerMaplibreRaster } from '@geoql/v-maplibre';
  import { Compare } from '@geoql/maplibre-gl-compare';
  import '@geoql/maplibre-gl-compare/style.css';
  import type {
    Map,
    RasterLayerSpecification,
    RasterSourceSpecification,
  } from 'maplibre-gl';
  import type {
    Orientation,
    SpectralBand,
    RasterPaintConfig,
    SpectralDemoProps,
  } from '~/types/defense-spectral';
  import type { Theme } from '~/types/compare';

  // MapLibre fetches raster tiles with fetch(), so the tile host MUST send
  // `Access-Control-Allow-Origin`. Esri's World_Imagery endpoints
  // (server/services.arcgisonline.com) send no CORS headers and now answer
  // 403 from the edge, which blanked the satellite layer. EOX Sentinel-2
  // cloudless serves the same kind of imagery with CORS enabled and is
  // already the satellite source used by the globe examples.
  const SATELLITE_SOURCE =
    'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg';

  const SATELLITE_ATTRIBUTION =
    'Imagery: <a href="https://s2maps.eu" target="_blank" rel="noreferrer">Sentinel-2 cloudless</a> by EOX, contains modified Copernicus Sentinel data';

  const BAND_PAINT: Record<SpectralBand, RasterPaintConfig> = {
    visual: { 'raster-opacity': 1 },
    thermal: {
      'raster-hue-rotate': 30,
      'raster-saturation': 0.6,
      'raster-contrast': 0.4,
      'raster-brightness-max': 0.85,
    },
    nightvision: {
      'raster-hue-rotate': 120,
      'raster-saturation': -0.4,
      'raster-brightness-max': 0.65,
      'raster-contrast': 0.3,
    },
  };

  const props = defineProps<SpectralDemoProps>();

  const colorMode = useColorMode();
  const containerRef = ref<HTMLDivElement | null>(null);

  let beforeMap: Map | null = null;
  let afterMap: Map | null = null;
  let compare: Compare | null = null;

  const compareTheme = computed<Theme>(() =>
    colorMode.value === 'dark' ? 'dark' : 'light',
  );

  const beforeMapOptions = computed(() => ({
    container: 'spectral-before',
    style: props.beforeStyle,
    center: [77.5, 34.0] as [number, number],
    zoom: 10,
  }));

  const afterMapOptions = computed(() => ({
    container: 'spectral-after',
    style: props.afterStyle,
    center: [77.5, 34.0] as [number, number],
    zoom: 10,
  }));

  const SATELLITE: RasterSourceSpecification = {
    type: 'raster',
    tiles: [SATELLITE_SOURCE],
    tileSize: 256,
    attribution: SATELLITE_ATTRIBUTION,
    maxzoom: 18,
  };

  function satelliteLayer(band: SpectralBand): RasterLayerSpecification {
    return {
      id: 'satellite-layer',
      type: 'raster',
      source: 'satellite-src',
      paint: BAND_PAINT[band],
    };
  }
  const beforeLayer = computed(() => satelliteLayer(props.beforeBand));
  const afterLayer = computed(() => satelliteLayer(props.afterBand));

  // The imagery goes under the first label layer of each basemap.
  const beforeLabels = ref('');
  const afterLabels = ref('');
  function firstLabelLayer(map: Map): string {
    return map.getStyle().layers.find((l) => l.type === 'symbol')?.id ?? '';
  }

  function initCompare(): void {
    if (!containerRef.value || !beforeMap || !afterMap) return;
    compare?.remove();
    compare = new Compare(beforeMap, afterMap, containerRef.value, {
      orientation: props.orientation,
      theme: compareTheme.value,
    });
  }

  function onBeforeMapLoaded(map: Map): void {
    beforeMap = map;
    beforeLabels.value = firstLabelLayer(map);
    if (afterMap) initCompare();
  }

  function onAfterMapLoaded(map: Map): void {
    afterMap = map;
    afterLabels.value = firstLabelLayer(map);
    if (beforeMap) initCompare();
  }

  watch(
    () => props.orientation,
    () => initCompare(),
  );
  watch(compareTheme, (theme) => compare?.setTheme(theme));

  onUnmounted(() => {
    compare?.remove();
    compare = null;
    beforeMap = null;
    afterMap = null;
  });
</script>

<template>
  <div ref="containerRef" class="relative size-full overflow-hidden">
    <VMap
      :options="beforeMapOptions"
      class="absolute inset-0"
      @loaded="onBeforeMapLoaded"
    >
      <VLayerMaplibreRaster
        source-id="satellite-src"
        layer-id="satellite-layer"
        :source="SATELLITE"
        :layer="beforeLayer"
        :before="beforeLabels"
      />
    </VMap>
    <VMap
      :options="afterMapOptions"
      class="absolute inset-0"
      @loaded="onAfterMapLoaded"
    >
      <VControlScale position="bottom-left" />
      <VLayerMaplibreRaster
        source-id="satellite-src"
        layer-id="satellite-layer"
        :source="SATELLITE"
        :layer="afterLayer"
        :before="afterLabels"
      />
    </VMap>
  </div>
</template>

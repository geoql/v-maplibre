import type { Map as MaplibreMap } from 'maplibre-gl';
import type { PickingInfo } from '@deck.gl/core';
import type { CategoryLegendItem, GradientLegendItem } from '@geoql/v-maplibre';
import type { FloodPoint, FloodSeverity } from '~/types/flood';

const ZOOM_THRESHOLD = 12;

const DOT_STROKE_COLOR: [number, number, number, number] = [255, 255, 255, 50];

const HEATMAP_COLOR_RANGE: [number, number, number][] = [
  [56, 189, 248],
  [59, 130, 246],
  [139, 92, 246],
  [249, 115, 22],
  [220, 38, 38],
  [153, 27, 27],
];

const CATEGORY_LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'major', label: 'Major (>500 km²)', color: '#dc2626' },
  { value: 'significant', label: 'Significant (>100 km²)', color: '#f97316' },
  { value: 'moderate', label: 'Moderate (>10 km²)', color: '#3b82f6' },
  { value: 'localized', label: 'Localized (≤10 km²)', color: '#38bdf8' },
];

const GRADIENT_LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 0,
    max: 500,
    minLabel: 'Low',
    maxLabel: 'High',
    colors: ['#38bdf8', '#3b82f6', '#8b5cf6', '#f97316', '#dc2626', '#991b1b'],
  },
];

const SEVERITY_LABELS: Record<FloodSeverity, string> = {
  major: 'Major',
  significant: 'Significant',
  moderate: 'Moderate',
  localized: 'Localized',
};

const SEVERITY_COLOR_CLASSES: Record<FloodSeverity, string> = {
  major: 'bg-red-500',
  significant: 'bg-orange-500',
  moderate: 'bg-blue-500',
  localized: 'bg-cyan-400',
};

/** The code sample that the example page shows. */
function buildCodeExample(
  cartoDarkStyle: string,
  cartoLightStyle: string,
): string {
  return `<script setup lang="ts">
                      import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                      import { VLayerDeckglHeatmap, VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';

                      const colorMode = useColorMode();
                      const mapStyle = computed(() =>
                        colorMode.value === 'dark'
                          ? '${cartoDarkStyle}'
                          : '${cartoLightStyle}',
                      );

                      const mapOptions = computed(() => ({
                        style: mapStyle.value,
                        center: [20, 10],
                        zoom: 2,
                      }));

                      const { data } = await useFetch('/api/groundsource');

                      const currentZoom = ref(2);
                      const showHeatmap = computed(() => currentZoom.value < 12);
                    </script>

                    <template>
                      <VMap :options="mapOptions" class="h-125 w-full">
                        <VControlNavigation position="top-right" />
                        <VLayerDeckglHeatmap
                          v-if="showHeatmap"
                          id="floods-heat"
                          :data="data.data"
                          :get-position="(d) => [d[0], d[1]]"
                          :get-weight="(d) => d[2]"
                          :radius-pixels="40"
                          :intensity="1.5"
                          :threshold="0.03"
                        />
                        <VLayerDeckglScatterplot
                          v-if="!showHeatmap"
                          id="floods"
                          :data="data.data"
                          :get-position="(d) => [d[0], d[1]]"
                          :get-fill-color="getAreaColor"
                          :get-radius="getAreaRadius"
                          :radius-min-pixels="3"
                          :radius-max-pixels="25"
                          :opacity="0.85"
                          :pickable="true"
                        />
                      </VMap>
                    </template>`;
}

export function useFloodForecastingExample() {
  const flood = useFloodData();
  const { mapStyle, cartoLightStyle, cartoDarkStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `flood-forecasting-${mapId}`,
    style: mapStyle.value,
    center: [20, 10] as [number, number],
    zoom: 2,
  }));

  const mapInstance = shallowRef<MaplibreMap | null>(null);
  const currentZoom = ref(2);

  const showHeatmap = computed(() => currentZoom.value < ZOOM_THRESHOLD);
  const showScatterplot = computed(() => currentZoom.value >= ZOOM_THRESHOLD);

  function handleMapLoad(map: MaplibreMap) {
    mapInstance.value = map;
    currentZoom.value = map.getZoom();
    map.on('zoomend', () => {
      currentZoom.value = map.getZoom();
    });
  }

  const hasData = computed(() => flood.filteredPoints.value.length > 0);
  const rawFloodPoints = computed(() => toRaw(flood.filteredPoints.value));

  function getPosition(d: unknown) {
    const p = d as FloodPoint;
    return [p[0], p[1]];
  }

  function getHeatmapWeight(d: unknown) {
    return (d as FloodPoint)[2];
  }

  function getRadius(d: unknown) {
    return flood.getAreaRadius((d as FloodPoint)[2]);
  }

  function getFillColor(d: unknown) {
    return flood.getAreaColor((d as FloodPoint)[2]);
  }

  function handleClick(info: PickingInfo) {
    if (info.object) {
      const point = info.object as FloodPoint;
      flood.selectPoint(point);
    }
  }

  const severityLabel = computed(() => {
    if (!flood.selectedPoint.value) return '';
    return SEVERITY_LABELS[flood.selectedPoint.value.severity] ?? 'Localized';
  });

  const severityColorClass = computed(() => {
    if (!flood.selectedPoint.value) return '';
    return (
      SEVERITY_COLOR_CLASSES[flood.selectedPoint.value.severity] ??
      'bg-cyan-400'
    );
  });

  const formattedArea = computed(() => {
    if (!flood.selectedPoint.value) return '';
    const area = flood.selectedPoint.value.areaKm2;
    return area >= 1
      ? `${area.toFixed(1)} km²`
      : `${(area * 1_000_000).toFixed(0)} m²`;
  });

  const popupOptions = {
    closeButton: true,
    closeOnClick: false,
    offset: 14,
    maxWidth: '280px',
    className: 'flood-event-popup',
  };

  const layerModeLabel = computed(() =>
    showHeatmap.value ? 'Density heatmap' : 'Individual events',
  );

  const codeExample = buildCodeExample(cartoDarkStyle, cartoLightStyle);

  const mapProps = computed(() => ({
    mapOptions: mapOptions.value,
    mapKey: mapStyle.value,
    showHeatmap: showHeatmap.value,
    showScatterplot: showScatterplot.value,
    gradientLegendItems: GRADIENT_LEGEND_ITEMS,
    categoryLegendItems: CATEGORY_LEGEND_ITEMS,
    hasData: hasData.value,
    rawFloodPoints: rawFloodPoints.value,
    getPosition,
    getHeatmapWeight,
    getRadius,
    getFillColor,
    dotStrokeColor: DOT_STROKE_COLOR,
    heatmapColorRange: HEATMAP_COLOR_RANGE,
    selectedPoint: flood.selectedPoint.value,
    popupOptions,
    severityLabel: severityLabel.value,
    severityColorClass: severityColorClass.value,
    formattedArea: formattedArea.value,
  }));

  const mapHandlers = {
    loaded: handleMapLoad,
    layerClick: handleClick,
    closePopup: flood.clearSelection,
  };

  const counterProps = computed(() => ({
    total: flood.total.value,
    loading: flood.loading.value,
    loaded: flood.loaded.value,
    progress: flood.progress.value,
    pointCount: rawFloodPoints.value.length,
    layerModeLabel: layerModeLabel.value,
  }));

  return {
    mapProps,
    mapHandlers,
    counterProps,
    yearRange: flood.yearRange,
    minYear: flood.minYear,
    maxYear: flood.maxYear,
    loading: flood.loading,
    yearCounts: flood.yearCounts,
    codeExample,
  };
}

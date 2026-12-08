import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type {
  IsochroneMarkerDragEndEvent,
  IsochroneResponse,
  MetricType,
  TransportMode,
  TransportModeOption,
} from '~/types/isochrone';

const TRANSPORT_MODES: TransportModeOption[] = [
  { value: 'auto', label: 'Car', icon: 'lucide:car' },
  { value: 'bicycle', label: 'Bicycle', icon: 'lucide:bike' },
  { value: 'pedestrian', label: 'Walk', icon: 'lucide:footprints' },
];

const TIME_CONTOURS = [
  { time: 5, color: '#dc2626', label: '5 min' },
  { time: 10, color: '#2563eb', label: '10 min' },
  { time: 15, color: '#16a34a', label: '15 min' },
];

const DISTANCE_CONTOURS = [
  { distance: 2, color: '#dc2626', label: '2 km' },
  { distance: 5, color: '#2563eb', label: '5 km' },
  { distance: 10, color: '#16a34a', label: '10 km' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VMarker, VControlScale, VControlLayer, VControlLegend, VLayerMaplibreIsochrone } from '@geoql/v-maplibre';

                  const originPoint = ref([-96.797, 32.777]); // Dallas
                  const isochroneData = ref(null);

                  // Contours - Valhalla expects colors without # prefix
                  const contours = [
                    { time: 5, color: 'dc2626', label: '5 min' },   // red
                    { time: 10, color: '2563eb', label: '10 min' }, // blue
                    { time: 15, color: '16a34a', label: '15 min' }, // green
                  ];

                  const legendItems = contours.map(c => ({
                    value: c.label, label: c.label, color: '#' + c.color,
                  }));

                  async function fetchIsochrone() {
                    const params = {
                      locations: [{ lat: originPoint.value[1], lon: originPoint.value[0] }],
                      costing: 'auto',
                      contours,
                      polygons: true,
                    };
                    const response = await $fetch('/api/valhalla?endpoint=isochrone&json=' +
                      encodeURIComponent(JSON.stringify(params)));
                    isochroneData.value = response;
                  }

                  function handleMarkerDrag(e) {
                    const { lng, lat } = e.target.getLngLat();
                    originPoint.value = [lng, lat];
                    fetchIsochrone();
                  }
                  </script>

                  <template>
                    <VMap :options="mapOptions" @loaded="fetchIsochrone">
                      <VControlScale position="bottom-left" />
                      <VLayerMaplibreIsochrone
                        v-if="isochroneData"
                        id="isochrone"
                        :data="isochroneData"
                        :fill-opacity="0.85"
                        :line-width="0"
                        :reverse-order="false"
                      />
                      <VMarker :coordinates="originPoint" :options="{ draggable: true }" @dragend="handleMarkerDrag" />
                      <VControlLegend ... />
                      <VControlLayer
                        layer-id="isochrone-fill"
                        title="Opacity"
                        position="bottom-right"
                        :opacity="0.85"
                      />
                    </VMap>
                  </template>`;

export function useIsochroneExample() {
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);
  const mapLoaded = ref(false);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const mapOptions = computed(() => ({
    container: `isochrone-map-${mapId}`,
    style: mapStyle.value,
    center: [-96.797, 32.777] as [number, number],
    zoom: 10,
  }));

  const originPoint = ref<[number, number]>([-96.797, 32.777]);
  const isochroneData = ref<IsochroneResponse | null>(null);

  const selectedMetric = ref<MetricType>('time');
  const selectedMode = ref<TransportMode>('auto');

  function getModeClass(mode: TransportMode): string {
    return selectedMode.value === mode
      ? 'bg-primary text-primary-foreground'
      : 'bg-muted hover:bg-muted/80';
  }

  const activeContours = computed(() =>
    selectedMetric.value === 'time' ? TIME_CONTOURS : DISTANCE_CONTOURS,
  );

  // Legend items for VControlLegend
  const legendItems = computed<CategoryLegendItem[]>(() =>
    activeContours.value.map((contour) => ({
      value: contour.label,
      label: contour.label,
      color: contour.color,
    })),
  );

  const legendTitle = computed(() =>
    selectedMetric.value === 'time' ? 'Travel Time' : 'Distance',
  );

  // Helper to remove # from hex color for Valhalla API
  function toValhallaColor(hex: string): string {
    return hex.replace('#', '');
  }

  async function fetchIsochrone(): Promise<void> {
    isLoading.value = true;
    error.value = null;

    try {
      // Valhalla expects colors without # prefix
      const contours =
        selectedMetric.value === 'time'
          ? TIME_CONTOURS.map((c) => ({
              time: c.time,
              color: toValhallaColor(c.color),
            }))
          : DISTANCE_CONTOURS.map((c) => ({
              distance: c.distance,
              color: toValhallaColor(c.color),
            }));

      const params = {
        locations: [
          {
            lat: originPoint.value[1],
            lon: originPoint.value[0],
          },
        ],
        costing: selectedMode.value,
        contours,
        polygons: true,
        denoise: 0.5,
        generalize: 50,
      };

      const url = `/api/valhalla?endpoint=isochrone&json=${encodeURIComponent(JSON.stringify(params))}`;
      const data = await apiFetch<IsochroneResponse>(url);

      isochroneData.value = data;
    } catch (err) {
      console.error('Isochrone fetch error:', err);
      error.value = 'Failed to load isochrone data';
    } finally {
      isLoading.value = false;
    }
  }

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
    mapLoaded.value = true;
    fetchIsochrone();
  }

  function handleMarkerDragEnd(event: IsochroneMarkerDragEndEvent): void {
    const lngLat = event.target.getLngLat();
    originPoint.value = [lngLat.lng, lngLat.lat];
    fetchIsochrone();
  }

  function handleModeChange(mode: TransportMode): void {
    selectedMode.value = mode;
    fetchIsochrone();
  }

  function handleMetricChange(metric: MetricType): void {
    selectedMetric.value = metric;
    fetchIsochrone();
  }

  watch(mapStyle, () => {
    mapLoaded.value = false;
  });

  return {
    mapStyle,
    mapOptions,
    mapLoaded,
    isLoading,
    error,
    originPoint,
    isochroneData,
    selectedMetric,
    selectedMode,
    transportModes: TRANSPORT_MODES,
    legendItems,
    legendTitle,
    getModeClass,
    handleMapLoad,
    handleMarkerDragEnd,
    handleModeChange,
    handleMetricChange,
    codeExample: CODE_EXAMPLE,
  };
}

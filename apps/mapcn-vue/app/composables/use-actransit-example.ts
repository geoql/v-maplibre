import type { Map as MapLibreMap } from 'maplibre-gl';
import type { PickingInfo } from '@deck.gl/core';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type {
  BusFeature,
  BusIconMapping,
  BusTrail,
  StopFeature,
} from '~/types/actransit';

const STOPS_MIN_ZOOM = 12;

const BUS_ICON_MAPPING: BusIconMapping = {
  bus: { x: 0, y: 0, width: 32, height: 64, mask: false },
};

const TRANSIT_LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'bus', label: 'Bus', color: '#ff4444' },
  { value: 'trail', label: 'Bus Trail', color: '#6666ff' },
  { value: 'selected', label: 'Selected Trail', color: '#ff6666' },
  { value: 'stop', label: 'Bus Stop', color: '#4285f4' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap } from '@geoql/v-maplibre';
                import { VLayerDeckglPath, VLayerDeckglIcon } from '@geoql/v-maplibre/deck.gl';

                // Fetch real-time AC Transit data
                const { buses, trails } = useActransitData();

                // Accessor functions for deck.gl layers
                const getBusPosition = (d) => d.coordinates;
                const getBusAngle = (d) => d.bearing; // Rotate icon based on heading
                const getTrailPath = (d) => d.path;
              </script>

              <template>
                <VMap :options="mapOptions" class="h-full w-full">
                  <!-- Bus history trails -->
                  <VLayerDeckglPath
                    id="bus-trails"
                    :data="trails"
                    :get-path="getTrailPath"
                    :get-color="getTrailColor"
                  />
                  <!-- Bus icons with bearing rotation -->
                  <VLayerDeckglIcon
                    id="buses"
                    :data="buses"
                    :get-position="getBusPosition"
                    :get-angle="getBusAngle"
                    :icon-atlas="busIconAtlas"
                    :billboard="false"
                    :pickable="true"
                    @click="handleBusClick"
                  />
                </VMap>
              </template>`;

export function useActransitExample() {
  const data = useActransitData();
  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `actransit-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.2681, 37.8044] as [number, number],
    zoom: 11,
  }));

  // Track current zoom level for showing/hiding stops
  const currentZoom = ref(11);
  const showStops = computed(() => currentZoom.value >= STOPS_MIN_ZOOM);

  // Selected stop for popup
  const selectedStopData = ref<StopFeature | null>(null);

  function handleMapLoad(map: MapLibreMap) {
    // Set initial zoom
    currentZoom.value = map.getZoom();
    // Update on zoom changes
    map.on('zoom', () => {
      currentZoom.value = map.getZoom();
    });
  }

  const selectedBus = computed(() => {
    if (!data.selectedTripId.value) return null;
    return (
      data.buses.value.find((b) => b.tripId === data.selectedTripId.value) ??
      null
    );
  });

  const busIconAtlas = ref<string | null>(null);

  function createBusIconAtlas(): string {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = 32;
    canvas.height = 64;

    ctx.fillStyle = '#ff4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(4, 4, 24, 56, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#87CEEB';
    ctx.beginPath();
    ctx.roundRect(6, 6, 20, 10, 2);
    ctx.fill();
    ctx.stroke();

    return canvas.toDataURL();
  }

  onMounted(() => {
    busIconAtlas.value = createBusIconAtlas();
  });

  function getBusPosition(d: unknown): [number, number] {
    return (d as BusFeature).coordinates;
  }

  function getBusSize(d: unknown): number {
    const bus = d as BusFeature;
    const isSelected = bus.tripId === data.selectedTripId.value;
    return isSelected ? 25 : 18;
  }

  function getBusAngle(d: unknown): number {
    return (d as BusFeature).bearing;
  }

  function getTrailPath(d: unknown): [number, number][] {
    return (d as BusTrail).path;
  }

  function getTrailColor(d: unknown): [number, number, number, number] {
    const trail = d as BusTrail;
    const isSelected = trail.tripId === data.selectedTripId.value;
    if (isSelected) return [255, 102, 102, 120];
    return [102, 102, 255, 60];
  }

  function getTrailWidth(d: unknown): number {
    const trail = d as BusTrail;
    const isSelected = trail.tripId === data.selectedTripId.value;
    return isSelected ? 4 : 2;
  }

  function handleBusClick(info: PickingInfo) {
    if (info.object) {
      const bus = info.object as BusFeature;
      data.selectTrip(bus.tripId);
      // Clear stop selection when selecting a bus
      selectedStopData.value = null;
    }
  }

  function closeBusPopup() {
    data.selectTrip(null);
  }

  // Get average speed for selected bus
  const selectedBusAvgSpeed = computed(() => {
    if (!data.selectedTripId.value) return null;
    return data.tripAverageSpeeds.value[data.selectedTripId.value] ?? null;
  });

  // Convert m/s to mph
  function msToMph(ms: number): number {
    return Math.round(ms * 2.237);
  }

  // Stop layer accessors
  function getStopPosition(d: unknown): [number, number] {
    return (d as StopFeature).coordinates;
  }

  function getStopColor(): [number, number, number, number] {
    return [66, 133, 244, 255]; // Google blue
  }

  function handleStopClick(info: PickingInfo) {
    if (info.object) {
      const stop = info.object as StopFeature;
      selectedStopData.value = stop;
      data.selectStop(stop);
    }
  }

  function closeStopPopup() {
    selectedStopData.value = null;
    data.selectStop(null);
  }

  function handleRouteFilterUpdate(value: string): void {
    data.routeFilter.value = value;
  }

  const mapProps = computed(() => ({
    mapOptions: mapOptions.value,
    mapKey: mapStyle.value,
    selectedTrail: data.selectedTrail.value,
    trails: data.trails.value,
    buses: data.buses.value,
    stops: data.stops.value,
    showStops: showStops.value,
    busIconAtlas: busIconAtlas.value,
    busIconMapping: BUS_ICON_MAPPING,
    transitLegendItems: TRANSIT_LEGEND_ITEMS,
    getTrailPath,
    getTrailColor,
    getTrailWidth,
    getBusPosition,
    getBusSize,
    getBusAngle,
    getStopPosition,
    getStopColor,
  }));

  const mapHandlers = {
    loaded: handleMapLoad,
    busClick: handleBusClick,
    stopClick: handleStopClick,
  };

  const busProps = computed(() => ({
    bus: selectedBus.value,
    avgSpeed: selectedBusAvgSpeed.value,
    msToMph,
  }));

  const busHandlers = {
    close: closeBusPopup,
  };

  const stopProps = computed(() => ({
    stop: selectedStopData.value,
    busSelected: selectedBus.value !== null,
  }));

  const stopHandlers = {
    close: closeStopPopup,
  };

  const panelProps = computed(() => ({
    busCount: data.buses.value.length,
    totalBuses: data.totalBuses.value,
    loading: data.loading.value,
    error: data.error.value,
    routeFilter: data.routeFilter.value,
    selectedBus: selectedBus.value,
    tripAverageSpeeds: data.tripAverageSpeeds.value,
  }));

  const panelHandlers = {
    'update:routeFilter': handleRouteFilterUpdate,
    refresh: data.fetchData,
    clearFilters: data.clearFilters,
  };

  return {
    mapProps,
    mapHandlers,
    busProps,
    busHandlers,
    stopProps,
    stopHandlers,
    panelProps,
    panelHandlers,
    codeExample: CODE_EXAMPLE,
  };
}

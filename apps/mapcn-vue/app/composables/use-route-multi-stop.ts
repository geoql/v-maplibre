import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { RouteLegInfo, RouteStop, ValhallaResponse } from '~/types/route';
import {
  useRouteUtils,
  decodePolyline,
  formatArrivalTime,
  getCumulativeDuration,
  reverseGeocode,
  fitMapToBounds,
} from '~/composables/use-route-utils';

const MARKER_OPTIONS = { draggable: true } as const;

const MARKER_BASE = `
    flex size-10 items-center justify-center rounded-full
    border-2 border-white shadow-lg transition-transform
    hover:scale-110
  `;

const STOP_BADGE_BASE = `
    relative z-10 flex size-7 shrink-0 items-center
    justify-center rounded-full border-2
  `;

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'route', label: 'Optimized Route', color: '#6366f1' },
  { value: 'start', label: 'Start', color: '#10b981' },
  { value: 'waypoint', label: 'Waypoint', color: '#3b82f6' },
  { value: 'end', label: 'End', color: '#ef4444' },
];

/** Map, stops, route and panel state of `examples/route/MultiStopTab.vue`. */
export function useRouteMultiStop() {
  const { mapStyle } = useRouteUtils();
  const panelOpen = ref(true);
  const toggleClass = computed(() => ({
    'bg-primary text-primary-foreground hover:bg-primary/90': !panelOpen.value,
  }));

  function togglePanel() {
    panelOpen.value = !panelOpen.value;
  }
  const mapId = useId();

  const multiStopMapOptions = computed(() => ({
    container: `multistop-map-${mapId}`,
    style: mapStyle.value,
    center: [-122.42, 37.77] as [number, number],
    zoom: 12,
  }));

  const stops = ref<RouteStop[]>([
    {
      name: 'Ferry Building',
      coordinates: [-122.3936, 37.7956],
      icon: 'lucide:building',
      type: 'start',
    },
    {
      name: 'Chinatown',
      coordinates: [-122.4058, 37.7941],
      icon: 'lucide:utensils',
      type: 'waypoint',
    },
    {
      name: 'Union Square',
      coordinates: [-122.4075, 37.7879],
      icon: 'lucide:shopping-bag',
      type: 'waypoint',
    },
    {
      name: 'Golden Gate Park',
      coordinates: [-122.4862, 37.7694],
      icon: 'lucide:trees',
      type: 'waypoint',
    },
    {
      name: "Fisherman's Wharf",
      coordinates: [-122.4169, 37.808],
      icon: 'lucide:anchor',
      type: 'end',
    },
  ]);

  const multiStopRouteCoordinates = ref<[number, number][]>([]);
  const multiStopLegs = ref<RouteLegInfo[]>([]);
  const multiStopTotalDuration = ref(0);
  const multiStopTotalDistance = ref(0);
  const multiStopLoading = ref(false);
  const optimizedOrder = ref<number[]>([]);

  function onMapLoaded(map: MaplibreMap) {
    const coords = stops.value.map((s) => s.coordinates);
    fitMapToBounds(
      map,
      coords,
      { top: 60, bottom: 60, left: 60, right: 60 },
      14,
    );
  }

  async function fetchMultiStopRoute() {
    multiStopLoading.value = true;

    try {
      const locations = stops.value.map((stop) => ({
        lat: stop.coordinates[1],
        lon: stop.coordinates[0],
      }));

      const params = {
        locations,
        costing: 'auto',
        directions_options: { units: 'kilometers' },
      };

      const url = `/api/valhalla?endpoint=optimized_route&json=${encodeURIComponent(JSON.stringify(params))}`;
      const data = await apiFetch<ValhallaResponse>(url);

      const allCoordinates: [number, number][] = [];
      const legs: RouteLegInfo[] = [];

      if (data.trip?.legs) {
        for (const leg of data.trip.legs) {
          const legCoords = decodePolyline(leg.shape);
          allCoordinates.push(...legCoords);
          legs.push({
            distance: leg.summary.length,
            duration: leg.summary.time,
            summary: leg.summary.name || 'Via local roads',
          });
        }
      }

      multiStopRouteCoordinates.value = allCoordinates;
      multiStopLegs.value = legs;
      multiStopTotalDuration.value = data.trip?.summary?.time || 0;
      multiStopTotalDistance.value = data.trip?.summary?.length || 0;

      if (data.trip?.locations) {
        optimizedOrder.value = data.trip.locations.map(
          (loc) => loc.original_index,
        );
      }
    } catch (err) {
      console.error('Multi-stop route fetch error:', err);
    } finally {
      multiStopLoading.value = false;
    }
  }

  async function handleStopDrag(index: number, newCoords: [number, number]) {
    const stop = stops.value[index];
    if (!stop) return;

    stop.coordinates = newCoords;
    stop.name = 'Loading...';

    const [name] = await Promise.all([
      reverseGeocode(newCoords),
      fetchMultiStopRoute(),
    ]);

    stop.name = name;
  }

  function getStopIconClass(stop: RouteStop): string {
    if (stop.type === 'start') return 'text-emerald-500';
    if (stop.type === 'end') return 'text-red-500';
    return 'text-blue-500';
  }

  function getStopBorderClass(stop: RouteStop): string {
    if (stop.type === 'start') return 'border-emerald-500 bg-emerald-500/10';
    if (stop.type === 'end') return 'border-red-500 bg-red-500/10';
    return 'border-blue-500 bg-blue-500/10';
  }

  function getMarkerBgClass(stop: RouteStop): string {
    if (stop.type === 'start') return 'bg-emerald-500';
    if (stop.type === 'end') return 'bg-red-500';
    return 'bg-blue-500';
  }

  function getMarkerClass(stop: RouteStop): string {
    return `${MARKER_BASE} ${getMarkerBgClass(stop)}`;
  }

  function getStopBadgeClass(stop: RouteStop): string {
    return `${STOP_BADGE_BASE} ${getStopBorderClass(stop)}`;
  }

  function getStopIconFullClass(stop: RouteStop): string {
    return `size-3.5 ${getStopIconClass(stop)}`;
  }

  function getLegDuration(index: number): number {
    return multiStopLegs.value[index]?.duration ?? 0;
  }

  function getLegDistance(index: number): number {
    return multiStopLegs.value[index]?.distance ?? 0;
  }

  function getArrivalTime(index: number): string {
    return formatArrivalTime(getCumulativeDuration(index, multiStopLegs.value));
  }

  tryOnMounted(() => {
    fetchMultiStopRoute();
  });

  const summaryProps = computed(() => ({
    loading: multiStopLoading.value,
    totalDuration: multiStopTotalDuration.value,
    totalDistance: multiStopTotalDistance.value,
    stopCount: stops.value.length,
    optimized: optimizedOrder.value.length > 0,
  }));

  const journeyProps = computed(() => ({
    stops: stops.value,
    legs: multiStopLegs.value,
    badgeClass: getStopBadgeClass,
    iconClass: getStopIconFullClass,
    arrivalTime: getArrivalTime,
    legDuration: getLegDuration,
    legDistance: getLegDistance,
  }));

  const panelProps = computed(() => ({
    open: panelOpen.value,
    toggleClass: toggleClass.value,
    summaryProps: summaryProps.value,
    journeyProps: journeyProps.value,
  }));

  const panelHandlers = {
    toggle: togglePanel,
  };

  return {
    mapStyle,
    multiStopMapOptions,
    stops,
    multiStopRouteCoordinates,
    markerOptions: MARKER_OPTIONS,
    onMapLoaded,
    handleStopDrag,
    getMarkerClass,
    legendItems: LEGEND_ITEMS,
    panelProps,
    panelHandlers,
  };
}

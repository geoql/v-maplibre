import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type {
  RouteDayCardListProps,
  TripActivityType,
  TripData,
  TripDayPlan,
  TripHighlight,
  ValhallaResponse,
} from '~/types/route';
import {
  useRouteUtils,
  decodePolyline,
  getActivityBadge,
  fitMapToBounds,
} from '~/composables/use-route-utils';

const CHEVRON_BASE =
  'size-4 text-muted-foreground transition-transform duration-200';
const ACTIVITY_BADGE_BASE =
  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-2xs font-medium';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'route', label: 'Driving Route', color: '#6366f1' },
  { value: 'waypoint', label: 'Waypoint / Highlight', color: '#6366f1' },
];

const NO_DAYS: TripDayPlan[] = [];
const NO_HIGHLIGHTS: TripHighlight[] = [];

/** Map, itinerary and panel state of `examples/route/TripPlannerTab.vue`. */
export function useRouteTripPlanner() {
  const { mapStyle } = useRouteUtils();
  const mapId = useId();

  const tripPlannerMapOptions = computed(() => ({
    container: `trip-planner-map-${mapId}`,
    style: mapStyle.value,
    center: [-120.5, 35.5] as [number, number],
    zoom: 5,
  }));

  const tripData = ref<TripData | null>(null);
  const highlights = computed(
    () => tripData.value?.highlights ?? NO_HIGHLIGHTS,
  );
  const tripRouteCoordinates = ref<[number, number][]>([]);
  const tripLoading = ref(false);
  const tripError = ref<string | null>(null);
  // shallowRef: a MapLibre map is a class instance — `ref()` would unwrap its
  // type into a plain object shape and break the MapLibreMap type.
  const mapInstance = shallowRef<MaplibreMap | null>(null);
  const panelOpen = ref(true);
  const toggleClass = computed(() => ({
    'bg-primary text-primary-foreground hover:bg-primary/90': !panelOpen.value,
  }));
  const expandedDays = ref<Set<number>>(new Set([1]));

  function fitToRoute(): void {
    const map = mapInstance.value;
    if (!map || !tripData.value?.routeWaypoints.length) return;
    fitMapToBounds(
      map,
      tripData.value.routeWaypoints,
      { top: 50, bottom: 50, left: 50, right: 50 },
      8,
    );
  }

  function onMapLoaded(map: MaplibreMap) {
    mapInstance.value = map;
    fitToRoute();
  }

  async function fetchTripPlan(regenerate = false) {
    tripLoading.value = true;
    tripError.value = null;

    let data: TripData;
    try {
      const seed = regenerate ? Date.now() : 'default';
      data = await apiFetch<TripData>(`/api/trip-planner?seed=${seed}`, {
        // The route waits up to 20s on the primary Overpass instance and 5s
        // on the mirror, so 30s leaves room for the slowest possible answer.
        timeout: 30_000,
      });
    } catch (err) {
      console.error('Trip planner fetch error:', err);
      tripError.value =
        'Could not build the itinerary: the planning service did not answer. Try again.';
      tripLoading.value = false;
      return;
    }

    tripData.value = data;
    fitToRoute();

    if (data.routeWaypoints.length > 1) {
      const locations = data.routeWaypoints.map(([lon, lat]) => ({
        lat,
        lon,
        type: 'break',
      }));
      const params = {
        locations,
        costing: 'auto',
        directions_options: { units: 'kilometers' },
      };
      const url = `/api/valhalla?json=${encodeURIComponent(JSON.stringify(params))}`;
      try {
        const routeData = await apiFetch<ValhallaResponse>(url, {
          timeout: 20_000,
        });

        const allCoordinates: [number, number][] = [];
        if (routeData.trip?.legs) {
          for (const leg of routeData.trip.legs) {
            allCoordinates.push(...decodePolyline(leg.shape));
          }
        }
        tripRouteCoordinates.value = allCoordinates;
      } catch (err) {
        // The itinerary is still usable without the driving line — the
        // waypoint markers and the day cards stay on the map.
        console.error('Valhalla route error:', err);
      }
    }

    tripLoading.value = false;
  }

  function togglePanel(): void {
    panelOpen.value = !panelOpen.value;
  }

  function toggleDayExpanded(day: number) {
    if (expandedDays.value.has(day)) {
      expandedDays.value.delete(day);
    } else {
      expandedDays.value.add(day);
    }
  }

  function getActivityBadgeClasses(type: TripActivityType) {
    return getActivityBadge(type);
  }

  function getChevronClass(day: number): string {
    return expandedDays.value.has(day)
      ? `${CHEVRON_BASE} rotate-180`
      : CHEVRON_BASE;
  }

  function getActivityBadgeClass(type: TripActivityType): string {
    const badge = getActivityBadge(type);
    return `${ACTIVITY_BADGE_BASE} ${badge.bg} ${badge.text}`;
  }

  tryOnMounted(() => {
    fetchTripPlan();
  });

  const daysProps = computed<RouteDayCardListProps>(() => ({
    days: tripData.value?.days ?? NO_DAYS,
    expandedDays: expandedDays.value,
    chevronClass: getChevronClass,
    badgeClass: getActivityBadgeClass,
    badgeClasses: getActivityBadgeClasses,
    toggleDay: toggleDayExpanded,
  }));

  const panelProps = computed(() => ({
    open: panelOpen.value,
    toggleClass: toggleClass.value,
    trip: tripData.value,
    loading: tripLoading.value,
    daysProps: daysProps.value,
  }));

  const panelHandlers = {
    toggle: togglePanel,
    regenerate: () => fetchTripPlan(true),
  };

  function retry(): void {
    fetchTripPlan(true);
  }

  return {
    mapStyle,
    tripPlannerMapOptions,
    highlights,
    tripRouteCoordinates,
    tripLoading,
    tripError,
    onMapLoaded,
    retry,
    legendItems: LEGEND_ITEMS,
    panelProps,
    panelHandlers,
  };
}

import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { RouteOption, ValhallaResponse } from '~/types/route';
import {
  useRouteUtils,
  fitMapToBounds,
  parseValhallaRoutes,
} from '~/composables/use-route-utils';

const ROUTE_OPTION_BASE =
  'w-full rounded-lg border p-3 text-left transition-all';
const ROUTE_OPTION_SELECTED = 'border-primary bg-card shadow-sm';
const ROUTE_OPTION_IDLE = `
    border-border bg-card/50
    hover:border-border/80 hover:bg-card
  `;

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'selected', label: 'Selected Route', color: '#6366f1' },
  { value: 'alternate', label: 'Alternate Route', color: '#6b7280' },
  { value: 'start', label: 'Origin (Rotterdam)', color: '#ef4444' },
  { value: 'end', label: 'Destination (Amsterdam)', color: '#10b981' },
];

/** Map, routes and panel state of `examples/route/PlanningTab.vue`. */
export function useRoutePlanning() {
  const { mapStyle } = useRouteUtils();
  const mapId = useId();
  const panelOpen = ref(true);
  const toggleClass = computed(() => ({
    'bg-primary text-primary-foreground hover:bg-primary/90': !panelOpen.value,
  }));

  const rotterdam = { coordinates: [4.4777, 51.9244] as [number, number] };
  const amsterdam = { coordinates: [4.9041, 52.3676] as [number, number] };

  const planningMapOptions = computed(() => ({
    container: `planning-map-${mapId}`,
    style: mapStyle.value,
    center: [4.5, 52.1] as [number, number],
    zoom: 8,
  }));

  const routeOptions = ref<RouteOption[]>([]);
  const selectedRouteIndex = ref(0);
  const planningLoading = ref(false);

  function onMapLoaded(map: MaplibreMap) {
    fitMapToBounds(
      map,
      [rotterdam.coordinates, amsterdam.coordinates],
      { top: 60, bottom: 60, left: 60, right: 60 },
      12,
    );
  }

  async function fetchRoutePlanning() {
    planningLoading.value = true;

    try {
      const params = {
        locations: [
          {
            lat: rotterdam.coordinates[1],
            lon: rotterdam.coordinates[0],
            type: 'break',
          },
          {
            lat: amsterdam.coordinates[1],
            lon: amsterdam.coordinates[0],
            type: 'break',
          },
        ],
        costing: 'auto',
        alternates: 2,
        directions_options: { units: 'kilometers' },
      };

      const url = `/api/valhalla?json=${encodeURIComponent(JSON.stringify(params))}`;
      const data = await apiFetch<ValhallaResponse>(url);

      routeOptions.value = parseValhallaRoutes(data);
    } catch (err) {
      console.error('Route planning fetch error:', err);
    } finally {
      planningLoading.value = false;
    }
  }

  function selectRoute(index: number) {
    selectedRouteIndex.value = index;
  }

  function getRouteColor(index: number): string {
    return index === selectedRouteIndex.value ? 'transparent' : '#6b7280';
  }

  function getRouteOpacity(index: number): number {
    return index === selectedRouteIndex.value ? 0 : 0.5;
  }

  function getRouteOptionClass(index: number): string {
    return `${ROUTE_OPTION_BASE} ${
      index === selectedRouteIndex.value
        ? ROUTE_OPTION_SELECTED
        : ROUTE_OPTION_IDLE
    }`;
  }

  function togglePanel(): void {
    panelOpen.value = !panelOpen.value;
  }

  tryOnMounted(() => {
    fetchRoutePlanning();
  });

  const panelProps = computed(() => ({
    open: panelOpen.value,
    loading: planningLoading.value,
    routes: routeOptions.value,
    selectedIndex: selectedRouteIndex.value,
    optionClass: getRouteOptionClass,
    toggleClass: toggleClass.value,
  }));

  const panelHandlers = {
    select: selectRoute,
    toggle: togglePanel,
  };

  return {
    mapStyle,
    rotterdam,
    amsterdam,
    planningMapOptions,
    routeOptions,
    selectedRouteIndex,
    onMapLoaded,
    selectRoute,
    getRouteColor,
    getRouteOpacity,
    legendItems: LEGEND_ITEMS,
    panelProps,
    panelHandlers,
  };
}

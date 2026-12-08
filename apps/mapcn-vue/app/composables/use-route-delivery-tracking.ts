import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { DeliveryRouteInfo, ValhallaResponse } from '~/types/route';
import {
  useRouteUtils,
  decodePolyline,
  fitMapToBounds,
} from '~/composables/use-route-utils';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'route', label: 'Delivery Route', color: '#3b82f6' },
  { value: 'store', label: 'Store (Pickup)', color: '#10b981' },
  { value: 'truck', label: 'Delivery Truck', color: '#3b82f6' },
  { value: 'home', label: 'Home (Dropoff)', color: '#3b82f6' },
];

/** Map, route and panel state of `examples/route/DeliveryTrackingTab.vue`. */
export function useRouteDeliveryTracking() {
  const { mapStyle } = useRouteUtils();
  const mapId = useId();

  const store = { coordinates: [-0.14, 51.5154] as [number, number] };
  const home = { coordinates: [-0.05, 51.5134] as [number, number] };

  const deliveryMapOptions = computed(() => ({
    container: `delivery-map-${mapId}`,
    style: mapStyle.value,
    center: [-0.105, 51.515] as [number, number],
    zoom: 12.5,
  }));

  const deliveryRouteCoordinates = ref<[number, number][]>([]);
  const deliveryRouteInfo = ref<DeliveryRouteInfo | null>(null);
  const deliveryLoading = ref(false);
  const panelOpen = ref(true);
  const toggleClass = computed(() => ({
    'bg-primary text-primary-foreground hover:bg-primary/90': !panelOpen.value,
  }));

  const truckPosition = computed(() => {
    if (deliveryRouteCoordinates.value.length < 2) return null;
    const midIndex = Math.floor(deliveryRouteCoordinates.value.length / 2);
    return deliveryRouteCoordinates.value[midIndex];
  });

  function onMapLoaded(map: MaplibreMap) {
    fitMapToBounds(
      map,
      [store.coordinates, home.coordinates],
      { top: 80, bottom: 60, left: 60, right: 60 },
      14,
    );
  }

  async function fetchDeliveryRoute() {
    deliveryLoading.value = true;

    try {
      const params = {
        locations: [
          {
            lat: store.coordinates[1],
            lon: store.coordinates[0],
            type: 'break',
          },
          { lat: home.coordinates[1], lon: home.coordinates[0], type: 'break' },
        ],
        costing: 'auto',
        directions_options: { units: 'kilometers' },
      };

      const url = `/api/valhalla?json=${encodeURIComponent(JSON.stringify(params))}`;
      const data = await apiFetch<ValhallaResponse>(url);
      const firstLeg = data.trip.legs[0];
      if (firstLeg) {
        deliveryRouteCoordinates.value = decodePolyline(firstLeg.shape);
        deliveryRouteInfo.value = {
          distance: data.trip.summary.length,
          duration: data.trip.summary.time,
        };
      }
    } catch (err) {
      console.error('Route fetch error:', err);
    } finally {
      deliveryLoading.value = false;
    }
  }

  function togglePanel(): void {
    panelOpen.value = !panelOpen.value;
  }

  tryOnMounted(() => {
    fetchDeliveryRoute();
  });

  const panelProps = computed(() => ({
    open: panelOpen.value,
    routeInfo: deliveryRouteInfo.value,
    loading: deliveryLoading.value,
    toggleClass: toggleClass.value,
  }));

  const panelHandlers = {
    toggle: togglePanel,
  };

  return {
    mapStyle,
    store,
    home,
    deliveryMapOptions,
    deliveryRouteCoordinates,
    deliveryRouteInfo,
    truckPosition,
    onMapLoaded,
    legendItems: LEGEND_ITEMS,
    panelProps,
    panelHandlers,
  };
}

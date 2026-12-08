import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { FeatureCollection, LineString } from 'geojson';
import type {
  Connection,
  LocationPoint,
  ProximityLocationMarker,
  ValhallaMatrixResponse,
} from '~/types/proximity';

const LOCATIONS: LocationPoint[] = [
  {
    id: '1',
    name: 'Main Warehouse',
    coordinates: [-73.95, 40.78],
    type: 'warehouse',
  },
  {
    id: '2',
    name: 'Store - Manhattan',
    coordinates: [-73.985, 40.758],
    type: 'store',
  },
  {
    id: '3',
    name: 'Store - Brooklyn',
    coordinates: [-73.945, 40.678],
    type: 'store',
  },
  {
    id: '4',
    name: 'Customer A',
    coordinates: [-74.015, 40.715],
    type: 'customer',
  },
  {
    id: '5',
    name: 'Customer B',
    coordinates: [-73.92, 40.73],
    type: 'customer',
  },
  {
    id: '6',
    name: 'Customer C',
    coordinates: [-73.97, 40.695],
    type: 'customer',
  },
];

function getMarkerColor(type: LocationPoint['type']): string {
  switch (type) {
    case 'warehouse':
      return '#8b5cf6';
    case 'store':
      return '#3b82f6';
    case 'customer':
      return '#22c55e';
    default:
      return '#6b7280';
  }
}

function getMarkerIcon(type: LocationPoint['type']): string {
  switch (type) {
    case 'warehouse':
      return 'lucide:warehouse';
    case 'store':
      return 'lucide:store';
    case 'customer':
      return 'lucide:user';
    default:
      return 'lucide:map-pin';
  }
}

function getLineColor(distance: number): string {
  if (distance < 5) return '#22c55e';
  if (distance < 10) return '#eab308';
  return '#ef4444';
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

// Stable per-location marker options / styles so the v-for does not allocate
const LOCATION_MARKERS: ProximityLocationMarker[] = LOCATIONS.map((loc) => ({
  ...loc,
  markerOptions: { color: getMarkerColor(loc.type) },
  iconStyle: { backgroundColor: getMarkerColor(loc.type) },
  icon: getMarkerIcon(loc.type),
}));

// Legend items for distance colors
const DISTANCE_LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: '< 5 km', label: '< 5 km', color: '#22c55e' },
  { value: '5-10 km', label: '5-10 km', color: '#eab308' },
  { value: '> 10 km', label: '> 10 km', color: '#ef4444' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VMarker, VControlLegend, VLayerMaplibreGeojson } from '@geoql/v-maplibre';

                const locations = [
                { id: '1', name: 'Warehouse', coordinates: [-73.95, 40.78] },
                { id: '2', name: 'Store A', coordinates: [-73.985, 40.758] },
                { id: '3', name: 'Store B', coordinates: [-73.945, 40.678] },
                ];

                const connections = ref([]);

                const distanceLegendItems = [
                { value: '< 5 km', label: '< 5 km', color: '#22c55e' },
                { value: '5-10 km', label: '5-10 km', color: '#eab308' },
                { value: '> 10 km', label: '> 10 km', color: '#ef4444' },
                ];

                // Fetch real road distances using Valhalla matrix API
                async function fetchDistances() {
                const matrixLocations = locations.map(loc => ({
                  lat: loc.coordinates[1],
                  lon: loc.coordinates[0],
                }));

                const params = {
                  sources: matrixLocations,
                  targets: matrixLocations,
                  costing: 'auto',
                  units: 'kilometers',
                };

                const url = \`/api/valhalla?endpoint=sources_to_targets&json=\${encodeURIComponent(JSON.stringify(params))}\`;
                const data = await $fetch(url);

                const conns = [];
                for (let i = 0; i < locations.length; i++) {
                  for (let j = i + 1; j < locations.length; j++) {
                    const cell = data.sources_to_targets[i][j];
                    conns.push({
                      from: locations[i],
                      to: locations[j],
                      distance: cell.distance,
                      duration: cell.time,
                    });
                  }
                }
                connections.value = conns.sort((a, b) => a.distance - b.distance);
                }

                onMounted(() => fetchDistances());
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VLayerMaplibreGeojson
                    source-id="connections"
                    layer-id="connection-lines"
                    :source="{ type: 'geojson', data: linesGeoJson }"
                    :layer="{ type: 'line', paint: { 'line-color': ['get', 'lineColor'], 'line-width': 2 } }"
                  />
                  <VMarker
                    v-for="loc in locations"
                    :key="loc.id"
                    :coordinates="loc.coordinates"
                    :options="{ color: getMarkerColor(loc.type) }"
                  />
                  <VControlLegend
                    :layer-ids="['connection-lines']"
                    type="category"
                    :items="distanceLegendItems"
                    title="Road Distance"
                    position="bottom-left"
                    :interactive="false"
                  />
                </VMap>
              </template>`;

export function useProximityExample() {
  const { mapStyle } = useMapStyle();
  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);
  const mapLoaded = ref(false);
  const distancesLoading = ref(false);
  const distancesError = ref<string | null>(null);
  const mapOptions = computed(() => ({
    container: `proximity-map-${mapId}`,
    style: mapStyle.value,
    center: [-73.98, 40.75] as [number, number],
    zoom: 11,
  }));

  const showAllConnections = ref(true);
  const selectedLocation = ref<string | null>(null);
  const connections = ref<Connection[]>([]);

  async function fetchDistances(): Promise<void> {
    distancesLoading.value = true;
    distancesError.value = null;

    try {
      const matrixLocations = LOCATIONS.map((loc) => ({
        lat: loc.coordinates[1],
        lon: loc.coordinates[0],
      }));

      const params = {
        sources: matrixLocations,
        targets: matrixLocations,
        costing: 'auto',
        units: 'kilometers',
      };

      const url = `/api/valhalla?endpoint=sources_to_targets&json=${encodeURIComponent(JSON.stringify(params))}`;
      const data = await apiFetch<ValhallaMatrixResponse>(url);

      const conns: Connection[] = [];
      for (let i = 0; i < LOCATIONS.length; i++) {
        for (let j = i + 1; j < LOCATIONS.length; j++) {
          const fromLoc = LOCATIONS[i];
          const toLoc = LOCATIONS[j];
          const cell = data.sources_to_targets[i]?.[j];

          if (fromLoc && toLoc && cell) {
            conns.push({
              from: fromLoc,
              to: toLoc,
              distance: cell.distance,
              duration: cell.time,
            });
          }
        }
      }

      connections.value = conns.sort((a, b) => a.distance - b.distance);
    } catch (err) {
      console.error('Failed to fetch distances:', err);
      distancesError.value = 'Failed to load road distances';
    } finally {
      distancesLoading.value = false;
    }
  }

  onMounted(() => {
    fetchDistances();
  });

  const visibleConnections = computed(() => {
    if (!selectedLocation.value) {
      return showAllConnections.value ? connections.value : [];
    }
    return connections.value.filter(
      (c) =>
        c.from.id === selectedLocation.value ||
        c.to.id === selectedLocation.value,
    );
  });

  const linesWithColor = computed<FeatureCollection<LineString>>(() => ({
    type: 'FeatureCollection',
    features: visibleConnections.value.map((conn) => ({
      type: 'Feature',
      properties: {
        distance: conn.distance.toFixed(2),
        fromName: conn.from.name,
        toName: conn.to.name,
        lineColor: getLineColor(conn.distance),
      },
      geometry: {
        type: 'LineString',
        coordinates: [conn.from.coordinates, conn.to.coordinates],
      },
    })),
  }));

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
    mapLoaded.value = true;
  }

  watch(mapStyle, () => {
    mapLoaded.value = false;
  });

  function toggleLocation(id: string): void {
    if (selectedLocation.value === id) {
      selectedLocation.value = null;
    } else {
      selectedLocation.value = id;
    }
  }

  function getLocationRowClass(id: string): string {
    return selectedLocation.value === id ? 'bg-primary/10' : 'hover:bg-muted';
  }

  function setShowAll(value: boolean): void {
    showAllConnections.value = value;
  }

  const mapProps = computed(() => ({
    mapOptions: mapOptions.value,
    mapKey: mapStyle.value,
    mapLoaded: mapLoaded.value,
    linesWithColor: linesWithColor.value,
    locationMarkers: LOCATION_MARKERS,
    distanceLegendItems: DISTANCE_LEGEND_ITEMS,
  }));

  const mapHandlers = {
    loaded: handleMapLoad,
    markerClick: toggleLocation,
  };

  const locationListProps = computed(() => ({
    locationMarkers: LOCATION_MARKERS,
    rowClass: getLocationRowClass,
    showAll: showAllConnections.value,
  }));

  const locationListHandlers = {
    'update:showAll': setShowAll,
    toggle: toggleLocation,
  };

  const connectionTableProps = computed(() => ({
    visibleConnections: visibleConnections.value,
    distancesLoading: distancesLoading.value,
    distancesError: distancesError.value,
    formatDuration,
  }));

  return {
    mapProps,
    mapHandlers,
    locationListProps,
    locationListHandlers,
    connectionTableProps,
    codeExample: CODE_EXAMPLE,
  };
}

import type { MapOptions, Map as MaplibreMap } from 'maplibre-gl';
import { AttributionControl } from 'maplibre-gl';
import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { ValhallaResponse } from '~/types/route';
import {
  useRouteUtils,
  decodePolyline,
  fitMapToBounds,
} from '~/composables/use-route-utils';

const SPEED_OPTIONS = [0.5, 1, 2, 4];
const SPEED_ACTIVE = 'border-primary bg-primary text-primary-foreground';
const SPEED_IDLE = `
    border-border
    hover:bg-muted
  `;

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'full', label: 'Full Route', color: '#94a3b8' },
  { value: 'progress', label: 'Traveled Path', color: '#3b82f6' },
  { value: 'start', label: 'Start', color: '#22c55e' },
  { value: 'end', label: 'End', color: '#ef4444' },
];

/** Map, route and playback state of `examples/route/PlaybackTab.vue`. */
export function useRoutePlayback() {
  const { mapStyle } = useRouteUtils();
  const mapId = useId();
  const mapRef = ref<MaplibreMap | null>(null);
  const mapLoaded = ref(false);
  const routeLoading = ref(false);

  const startLocation = {
    coordinates: [-74.006, 40.7128] as [number, number],
  };
  const endLocation = { coordinates: [-73.8648, 40.7614] as [number, number] };

  const mapOptions = computed<MapOptions>(() => ({
    container: `playback-map-${mapId}`,
    style: mapStyle.value,
    center: [-73.93, 40.74] as [number, number],
    zoom: 10,
    attributionControl: false,
  }));

  const routeCoordinates = ref<[number, number][]>([]);
  const routeInfo = ref<{ distance: number; duration: number } | null>(null);

  const isPlaying = ref(false);
  const progress = ref(0);
  const speed = ref(1);
  const currentPosition = ref<[number, number]>(startLocation.coordinates);
  const animationFrameId = ref<number | null>(null);
  const lastTimestamp = ref<number | null>(null);

  function getSpeedClass(s: number): string {
    return speed.value === s ? SPEED_ACTIVE : SPEED_IDLE;
  }

  function getDistance(p1: [number, number], p2: [number, number]): number {
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    return Math.sqrt(dx * dx + dy * dy);
  }

  const segmentDistances = computed(() => {
    if (routeCoordinates.value.length < 2) return [];
    const distances: number[] = [];
    for (let i = 0; i < routeCoordinates.value.length - 1; i++) {
      const p1 = routeCoordinates.value[i];
      const p2 = routeCoordinates.value[i + 1];
      if (p1 && p2) {
        distances.push(getDistance(p1, p2));
      }
    }
    return distances;
  });

  const totalDistance = computed(() =>
    segmentDistances.value.reduce((a, b) => a + b, 0),
  );

  function getPositionAtProgress(progressPercent: number): [number, number] {
    const coords = routeCoordinates.value;
    const firstCoord = coords[0];
    const lastCoord = coords[coords.length - 1];

    if (coords.length === 0 || !firstCoord) return startLocation.coordinates;
    if (progressPercent <= 0) return firstCoord;
    if (progressPercent >= 100 && lastCoord) return lastCoord;

    const targetDistance = (progressPercent / 100) * totalDistance.value;
    let accumulatedDistance = 0;

    for (let i = 0; i < segmentDistances.value.length; i++) {
      const segmentDist = segmentDistances.value[i];
      if (segmentDist === undefined) continue;

      if (accumulatedDistance + segmentDist >= targetDistance) {
        const segmentProgress =
          (targetDistance - accumulatedDistance) / segmentDist;
        const p1 = coords[i];
        const p2 = coords[i + 1];
        if (p1 && p2) {
          return [
            p1[0] + (p2[0] - p1[0]) * segmentProgress,
            p1[1] + (p2[1] - p1[1]) * segmentProgress,
          ];
        }
      }
      accumulatedDistance += segmentDist;
    }

    return lastCoord ?? startLocation.coordinates;
  }

  function animate(timestamp: number): void {
    if (!isPlaying.value) return;

    if (lastTimestamp.value === null) {
      lastTimestamp.value = timestamp;
    }

    const deltaTime = timestamp - lastTimestamp.value;
    lastTimestamp.value = timestamp;

    const progressIncrement = (deltaTime / 15000) * 100 * speed.value;
    progress.value = Math.min(100, progress.value + progressIncrement);
    currentPosition.value = getPositionAtProgress(progress.value);

    if (progress.value >= 100) {
      isPlaying.value = false;
      return;
    }

    animationFrameId.value = requestAnimationFrame(animate);
  }

  function play(): void {
    if (routeCoordinates.value.length === 0) return;
    if (progress.value >= 100) {
      progress.value = 0;
    }
    isPlaying.value = true;
    lastTimestamp.value = null;
    animationFrameId.value = requestAnimationFrame(animate);
  }

  function pause(): void {
    isPlaying.value = false;
    if (animationFrameId.value) {
      cancelAnimationFrame(animationFrameId.value);
    }
  }

  function stop(): void {
    pause();
    progress.value = 0;
    const firstCoord = routeCoordinates.value[0];
    if (firstCoord) {
      currentPosition.value = firstCoord;
    }
  }

  function setProgress(value: number): void {
    progress.value = value;
    currentPosition.value = getPositionAtProgress(value);
  }

  function togglePlay(): void {
    if (isPlaying.value) {
      pause();
    } else {
      play();
    }
  }

  function setSpeed(value: number): void {
    speed.value = value;
  }

  async function fetchRoute() {
    routeLoading.value = true;

    try {
      const params = {
        locations: [
          {
            lat: startLocation.coordinates[1],
            lon: startLocation.coordinates[0],
            type: 'break',
          },
          {
            lat: endLocation.coordinates[1],
            lon: endLocation.coordinates[0],
            type: 'break',
          },
        ],
        costing: 'auto',
        directions_options: { units: 'kilometers' },
      };

      const url = `/api/valhalla?json=${encodeURIComponent(JSON.stringify(params))}`;
      const data = await $fetch<ValhallaResponse>(url);

      if (data.trip?.legs?.[0]?.shape) {
        routeCoordinates.value = decodePolyline(data.trip.legs[0].shape);
        routeInfo.value = {
          distance: data.trip.summary.length,
          duration: data.trip.summary.time,
        };
        const firstCoord = routeCoordinates.value[0];
        if (firstCoord) {
          currentPosition.value = firstCoord;
        }

        if (mapRef.value) {
          fitMapToBounds(
            mapRef.value as unknown as Parameters<typeof fitMapToBounds>[0],
            [startLocation.coordinates, endLocation.coordinates],
            { top: 80, bottom: 200, left: 80, right: 80 },
            14,
          );
        }
      }
    } catch (err) {
      console.error('Route fetch error:', err);
    } finally {
      routeLoading.value = false;
    }
  }

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
    mapLoaded.value = true;

    map.addControl(new AttributionControl({ compact: true }));

    fitMapToBounds(
      map as unknown as Parameters<typeof fitMapToBounds>[0],
      [startLocation.coordinates, endLocation.coordinates],
      { top: 80, bottom: 200, left: 80, right: 80 },
      14,
    );

    fetchRoute();
  }

  watch(mapStyle, () => {
    mapLoaded.value = false;
  });

  onUnmounted(() => {
    if (animationFrameId.value) {
      cancelAnimationFrame(animationFrameId.value);
    }
  });

  const progressPath = computed((): [number, number][] => {
    if (routeCoordinates.value.length < 2) return [];

    const pos = getPositionAtProgress(progress.value);
    const coords: [number, number][] = [];

    for (let i = 0; i < routeCoordinates.value.length - 1; i++) {
      const p1 = routeCoordinates.value[i];
      if (!p1) continue;

      coords.push(p1);

      const segmentStartDist =
        segmentDistances.value.slice(0, i).reduce((a, b) => a + b, 0) /
        totalDistance.value;
      const segmentEndDist =
        segmentDistances.value.slice(0, i + 1).reduce((a, b) => a + b, 0) /
        totalDistance.value;

      if (
        progress.value / 100 >= segmentStartDist &&
        progress.value / 100 <= segmentEndDist
      ) {
        coords.push(pos);
        break;
      }
    }

    if (progress.value >= 100) {
      return routeCoordinates.value;
    }

    return coords;
  });

  const controlsProps = computed(() => ({
    isPlaying: isPlaying.value,
    progress: progress.value,
    speed: speed.value,
    routeInfo: routeInfo.value,
    hasRoute: routeCoordinates.value.length > 0,
    speedOptions: SPEED_OPTIONS,
    speedClass: getSpeedClass,
  }));

  const controlsHandlers = {
    togglePlay,
    stop,
    seek: setProgress,
    setSpeed,
  };

  return {
    mapStyle,
    mapOptions,
    mapLoaded,
    routeLoading,
    startLocation,
    endLocation,
    routeCoordinates,
    currentPosition,
    legendItems: LEGEND_ITEMS,
    progressPath,
    handleMapLoad,
    controlsProps,
    controlsHandlers,
  };
}

import type { Map as MaplibreMap } from 'maplibre-gl';
import type { GeofenceDrawMode } from '~/types/defense-drone-c2';

const CODE_EXAMPLE = `<script setup lang="ts">
  import { VMap, VControlNavigation } from '@geoql/v-maplibre';

  const colorMode = useColorMode();
  const mapStyle = computed(() =>
    colorMode.value === 'dark'
      ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
      : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
  );
  </script>

  <template>
    <VMap :options="{ style: mapStyle, center: [70.5, 26.8], zoom: 11, pitch: 45 }">
      <VControlNavigation position="top-right" />
    </VMap>
  </template>`;

export function useDroneC2Example() {
  const {
    units,
    patrolPaths,
    waypoints,
    loopedTime,
    isPlaying,
    speed,
    selectedUnitId,
    selectedUnit,
    positions,
    telemetry,
    play,
    pause,
    resetAnimation,
    setSpeed,
    selectUnit,
    cleanup: cleanupDrone,
  } = useDroneC2();

  const {
    drawMode,
    initDraw,
    setDrawMode,
    clearGeofence,
    checkBreaches,
    cleanup: cleanupGeofence,
  } = useGeofence();

  const selectedTelemetry = computed(() => {
    if (!selectedUnitId.value) return null;
    return telemetry.value[selectedUnitId.value] ?? null;
  });

  const breaches = computed(() => checkBreaches(positions.value, units.value));

  const breachCount = computed(() => breaches.value.length);

  function handleMapLoaded(map: MaplibreMap): void {
    map.once('style.load', () => {
      initDraw(map);
    });
    if (map.isStyleLoaded()) {
      initDraw(map);
    }
  }

  function handleSetGeofenceMode(mode: GeofenceDrawMode): void {
    setDrawMode(mode);
  }

  function handleClearGeofence(): void {
    clearGeofence();
  }

  onMounted(() => {
    play();
  });

  onUnmounted(() => {
    cleanupGeofence();
    cleanupDrone();
  });

  function handleSelectUnit(unitId: string): void {
    selectUnit(selectedUnitId.value === unitId ? null : unitId);
  }

  return {
    units,
    patrolPaths,
    positions,
    waypoints,
    loopedTime,
    isPlaying,
    speed,
    selectedUnitId,
    selectedUnit,
    selectedTelemetry,
    breaches,
    breachCount,
    drawMode,
    play,
    pause,
    resetAnimation,
    setSpeed,
    handleMapLoaded,
    handleSetGeofenceMode,
    handleClearGeofence,
    handleSelectUnit,
    codeExample: CODE_EXAMPLE,
  };
}

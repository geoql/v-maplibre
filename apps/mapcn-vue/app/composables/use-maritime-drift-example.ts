import type { DriftMode } from '~/types/maritime-drift';

/** The code sample that the example page shows. */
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
    <VMap :options="{ style: mapStyle, center: [73.5, 15.5], zoom: 7 }">
      <VControlNavigation position="top-right" />
    </VMap>
  </template>`;

export function useMaritimeDriftExample() {
  const drift = useMaritimeDrift();

  function handleUpdateMode(m: DriftMode): void {
    drift.mode.value = m;
  }

  function handleUpdateParticleCount(n: number): void {
    drift.particleCount.value = n;
  }

  function handleUpdateCurrentSpeedKn(s: number): void {
    drift.currentSpeedKn.value = s;
  }

  function handleUpdateCurrentBearingDeg(b: number): void {
    drift.currentBearingDeg.value = b;
  }

  function handleUpdateWindSpeedKn(s: number): void {
    drift.windSpeedKn.value = s;
  }

  function handleUpdateWindBearingDeg(b: number): void {
    drift.windBearingDeg.value = b;
  }

  function handleUpdateDurationHours(h: number): void {
    drift.durationHours.value = h;
  }

  function handleUpdateShowHeatmap(v: boolean): void {
    drift.showHeatmap.value = v;
  }

  const panelProps = computed(() => ({
    mode: drift.mode.value,
    particleCount: drift.particleCount.value,
    currentSpeedKn: drift.currentSpeedKn.value,
    currentBearingDeg: drift.currentBearingDeg.value,
    windSpeedKn: drift.windSpeedKn.value,
    windBearingDeg: drift.windBearingDeg.value,
    durationHours: drift.durationHours.value,
    showHeatmap: drift.showHeatmap.value,
    isPlaying: drift.isPlaying.value,
    stats: drift.stats.value,
  }));

  const panelHandlers = {
    'update:mode': handleUpdateMode,
    'update:particle-count': handleUpdateParticleCount,
    'update:current-speed-kn': handleUpdateCurrentSpeedKn,
    'update:current-bearing-deg': handleUpdateCurrentBearingDeg,
    'update:wind-speed-kn': handleUpdateWindSpeedKn,
    'update:wind-bearing-deg': handleUpdateWindBearingDeg,
    'update:duration-hours': handleUpdateDurationHours,
    'update:show-heatmap': handleUpdateShowHeatmap,
    play: drift.play,
    pause: drift.pause,
    reset: drift.reset,
  };

  onMounted(() => {
    drift.play();
  });

  onUnmounted(() => {
    drift.cleanup();
  });

  return {
    mode: drift.mode,
    currentTime: drift.currentTime,
    showHeatmap: drift.showHeatmap,
    datumLng: drift.datumLng,
    datumLat: drift.datumLat,
    probabilityHull: drift.probabilityHull,
    particlePositionData: drift.particlePositionData,
    tripData: drift.tripData,
    vectorData: drift.vectorData,
    panelProps,
    panelHandlers,
    codeExample: CODE_EXAMPLE,
  };
}

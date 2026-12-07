<script setup lang="ts">
  import type { Map as MaplibreMap } from 'maplibre-gl';
  import type { GeofenceDrawMode } from '~/types/defense-drone-c2';

  usePageGeo({
    title: 'Multi-Drone C2 Dashboard - mapcn-vue Examples',
    description:
      'Command & Control dashboard with multiple drones and UGVs tracked on a 3D map in real-time.',
  });

  defineOgImage('SiteDoc', {
    title: 'Multi-Drone C2 Dashboard',
    description:
      'Real-time command & control for 4 UAVs + 2 UGVs over the Thar Desert.',
    category: 'Examples',
  });

  const {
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
    codeExample,
  } = useDroneC2Example();
</script>

<template>
  <ComponentDemo
    title="Multi-Drone C2 Dashboard"
    description="Command & Control dashboard tracking 4 UAVs and 2 UGVs patrolling the Thar Desert, Rajasthan. Real-time animated trails via deck.gl TripsLayer with unit selection and telemetry readout."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesDroneC2MapContainer
        :units="units"
        :patrol-paths="patrolPaths"
        :positions="positions"
        :waypoints="waypoints"
        :looped-time="loopedTime"
        :selected-unit-id="selectedUnitId"
        :is-playing="isPlaying"
        class="size-full"
        @map-loaded="handleMapLoaded"
      />

      <div class="absolute top-4 right-4 z-10 mt-40 md:mt-24">
        <ExamplesDroneC2GeofenceToolbar
          :draw-mode="drawMode"
          :breach-count="breachCount"
          @set-mode="handleSetGeofenceMode"
          @clear="handleClearGeofence"
        />
      </div>

      <ExamplesDroneC2MapOverlays
        :breaches="breaches"
        :selected-unit="selectedUnit"
        :selected-telemetry="selectedTelemetry"
      />

      <MapPanel title="Drone C2">
        <ExamplesDroneC2ControlPanel
          :units="units"
          :is-playing="isPlaying"
          :speed="speed"
          :selected-unit-id="selectedUnitId"
          @play="play"
          @pause="pause"
          @reset="resetAnimation"
          @set-speed="setSpeed"
          @select-unit="handleSelectUnit"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

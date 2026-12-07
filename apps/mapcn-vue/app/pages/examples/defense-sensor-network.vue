<script setup lang="ts">
  import type { SensorType } from '~/types/defense-sensor';

  usePageGeo({
    title: 'Sensor Network & EW Coverage - mapcn-vue Examples',
    description:
      'Distributed sensor network with electronic warfare coverage zones and simulated threat detection along the Arunachal Pradesh border.',
  });

  defineOgImage('SiteDoc', {
    title: 'Sensor Network & EW Coverage',
    description:
      'Distributed sensor network with electronic warfare coverage zones and simulated threat detection.',
    category: 'Examples',
  });

  const {
    sensors,
    threats,
    activeSensorTypes,
    radiusMultiplier,
    pulseTime,
    stats,
    coverageZones,
    sensorTypes,
    toggleSensorType,
    startAnimation,
    startThreats,
    cleanup,
    codeExample,
  } = useSensorNetwork();
  onMounted(() => {
    startAnimation();
    startThreats();
  });

  onUnmounted(() => {
    cleanup();
  });

  function handleToggleType(type: SensorType): void {
    toggleSensorType(type);
  }
</script>

<template>
  <ComponentDemo
    title="Sensor Network & EW Coverage"
    description="Distributed sensor network with electronic warfare coverage zones and simulated threat detection along the Arunachal Pradesh border region."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesSensorNetworkMapContainer
        :sensors="sensors"
        :threats="threats"
        :coverage-zones="coverageZones"
        :radius-multiplier="radiusMultiplier[0]!"
        :pulse-time="pulseTime"
        class="size-full"
      />

      <MapPanel title="Sensor Network">
        <ExamplesSensorNetworkControlPanel
          v-model:radius-multiplier="radiusMultiplier"
          :active-sensor-types="activeSensorTypes"
          :stats="stats"
          :sensor-types="sensorTypes"
          @toggle-type="handleToggleType"
        />
      </MapPanel>

      <div class="absolute inset-x-0 bottom-10 z-10">
        <ExamplesSensorNetworkAlertPanel :threats="threats" />
      </div>
    </div>
  </ComponentDemo>
</template>

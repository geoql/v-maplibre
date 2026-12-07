<script setup lang="ts">
  import type { BorderLayerName } from '~/types/defense-border';

  usePageGeo({
    title: 'Border Surveillance Dashboard - mapcn-vue Examples',
    description:
      'Defense border surveillance demo showing the India-China LAC with camera positions, patrol routes, and intrusion detection zones.',
  });

  defineOgImage('SiteDoc', {
    title: 'Border Surveillance Dashboard',
    description:
      'LAC sector surveillance with 8 cameras, 2 patrols, and 3 intrusion zones.',
    category: 'Examples',
  });

  const {
    borderLine,
    cameras,
    patrols,
    positions,
    intrusionZones,
    visibleLayers,
    loopedTime,
    isPlaying,
    speed,
    toggleLayer,
    startAnimation,
    pauseAnimation,
    setSpeed,
    cleanup,
    codeExample,
  } = useBorderSurveillance();
  const cameraCount = computed(() => cameras.value.length);

  const activeAlerts = computed(
    () => intrusionZones.value.filter((z) => z.alertLevel === 'high').length,
  );

  function handleToggleLayer(layer: BorderLayerName): void {
    toggleLayer(layer);
  }

  function handleSetSpeed(newSpeed: number): void {
    setSpeed(newSpeed);
  }

  onMounted(() => {
    startAnimation();
  });

  onUnmounted(() => {
    cleanup();
  });
</script>

<template>
  <ComponentDemo
    title="Border Surveillance Dashboard"
    description="Defense surveillance of the India-China LAC (Ladakh sector) with 8 surveillance cameras, 2 animated patrol routes, and 3 intrusion detection zones. Real-time animated trails via deck.gl TripsLayer."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesBorderSurveillanceMapContainer
        :border-line="borderLine"
        :cameras="cameras"
        :patrols="patrols"
        :positions="positions"
        :intrusion-zones="intrusionZones"
        :visible-layers="visibleLayers"
        :looped-time="loopedTime"
        :is-playing="isPlaying"
        class="size-full"
      />

      <ExamplesBorderSurveillanceAlertBanner :active-alerts="activeAlerts" />

      <MapPanel title="Border Surveillance">
        <ExamplesBorderSurveillanceControlPanel
          :visible-layers="visibleLayers"
          :is-playing="isPlaying"
          :speed="speed"
          :intrusion-zones="intrusionZones"
          :camera-count="cameraCount"
          @toggle-layer="handleToggleLayer"
          @play="startAnimation"
          @pause="pauseAnimation"
          @set-speed="handleSetSpeed"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

<script setup lang="ts">
  usePageGeo({
    title: 'Pitch & Bearing Control - mapcn-vue Examples',
    description:
      'Interactive sliders for adjusting map pitch (tilt) and bearing (rotation).',
  });

  defineOgImage('SiteDoc', {
    title: 'Pitch & Bearing Control',
    description:
      'Interactive sliders for adjusting map pitch (tilt) and bearing (rotation).',
    category: 'MapLibre',
  });

  const {
    mapStyle,
    mapOptions,
    sky,
    pitch,
    bearing,
    zoom,
    handleMapLoad,
    resetView,
    set3DView,
    setBirdsEye,
    handlePitchSlider,
    handleBearingSlider,
    handleZoomSlider,
    codeExample,
  } = usePitchControlExample();
</script>

<template>
  <ComponentDemo
    title="Pitch & Bearing Control"
    description="Adjust map pitch (tilt angle) and bearing (rotation) with interactive sliders. Create stunning 3D perspectives of your maps."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0">
      <div class="relative size-full overflow-hidden">
        <ClientOnly>
          <ExamplesPitchControlMapContainer
            :map-options="mapOptions"
            :map-key="mapStyle"
            :sky="sky"
            @loaded="handleMapLoad"
          />
          <template #fallback>
            <div class="flex h-full items-center justify-center bg-muted">
              <Icon
                name="lucide:loader-2"
                class="size-8 animate-spin text-muted-foreground"
              />
            </div>
          </template>
        </ClientOnly>
      </div>

      <ExamplesPitchControlControlsPanel
        :pitch="pitch"
        :bearing="bearing"
        :zoom="zoom"
        @reset="resetView"
        @view3d="set3DView"
        @birds-eye="setBirdsEye"
        @pitch-change="handlePitchSlider"
        @bearing-change="handleBearingSlider"
        @zoom-change="handleZoomSlider"
      />
    </div>
  </ComponentDemo>
</template>

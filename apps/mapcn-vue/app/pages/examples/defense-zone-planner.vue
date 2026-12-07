<script setup lang="ts">
  import type { Map as MaplibreMap } from 'maplibre-gl';
  import type { DrawMode, ZoneType } from '~/types/defense-zone-planner';

  usePageGeo({
    title: 'Defense Zone Planner - mapcn-vue Examples',
    description:
      'Draw danger zones (minefields, restricted areas) on the map and visualize safe corridors between them.',
  });

  defineOgImage('SiteDoc', {
    title: 'Defense Zone Planner',
    description:
      'Interactive minefield and danger zone planning with terra-draw on MapLibre GL.',
    category: 'Examples',
  });

  const {
    zones,
    drawMode,
    activeZoneType,
    initDraw,
    setDrawMode,
    removeZone,
    clearZones,
    cleanup,
    codeExample,
  } = useZonePlanner();
  function handleMapLoaded(map: MaplibreMap): void {
    map.once('style.load', () => {
      initDraw(map);
    });
    if (map.isStyleLoaded()) {
      initDraw(map);
    }
  }

  function handleSetMode(mode: DrawMode): void {
    setDrawMode(mode);
  }

  function handleSetZoneType(type: ZoneType): void {
    activeZoneType.value = type;
  }

  function handleRemoveZone(id: string): void {
    removeZone(id);
  }

  function handleClearAll(): void {
    clearZones();
  }

  onUnmounted(() => {
    cleanup();
  });
</script>

<template>
  <ComponentDemo
    title="Defense Zone Planner"
    description="Draw danger zones (minefields, restricted areas, hazards) on the map using terra-draw. Pre-placed example zones in the Thar Desert, Rajasthan with polygon area calculations and zone management."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesZonePlannerMapContainer
        :zones="zones"
        class="size-full"
        @map-loaded="handleMapLoaded"
      />

      <MapPanel title="Zone Planner">
        <ExamplesZonePlannerControlPanel
          :zones="zones"
          :draw-mode="drawMode"
          :active-zone-type="activeZoneType"
          @set-mode="handleSetMode"
          @set-zone-type="handleSetZoneType"
          @remove-zone="handleRemoveZone"
          @clear-all="handleClearAll"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

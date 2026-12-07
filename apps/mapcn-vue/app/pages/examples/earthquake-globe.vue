<script setup lang="ts">
  usePageGeo({
    title: 'Earthquake Globe - mapcn-vue Examples',
    description: 'Live 3D globe showing worldwide seismic activity from USGS.',
  });

  defineOgImage('SiteDoc', {
    title: 'Earthquake Globe',
    description: 'Live 3D globe showing worldwide seismic activity from USGS.',
    category: 'Examples',
  });

  const {
    mapOptions,
    earthquakeData,
    selectedQuake,
    loading,
    legendItems,
    magnitudeBarWidth,
    depthBarWidth,
    formattedTime,
    sunAzimuth,
    sunAltitude,
    localSunAltitude,
    getPosition,
    getRadius,
    getFillColor,
    handleClick,
    clearSelection,
    codeExample,
  } = useEarthquakeGlobe();
</script>

<template>
  <ComponentDemo
    title="Earthquake Globe"
    description="Live 3D globe visualization of worldwide seismic activity from USGS. Click any point to see earthquake details."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden bg-black">
      <ClientOnly>
        <ExamplesEarthquakeGlobeMapContainer
          :map-options="mapOptions"
          :earthquake-data="earthquakeData"
          :loading="loading"
          :legend-items="legendItems"
          :sun-azimuth="sunAzimuth"
          :sun-altitude="sunAltitude"
          :local-sun-altitude="localSunAltitude"
          :get-position="getPosition"
          :get-radius="getRadius"
          :get-fill-color="getFillColor"
          @quake-click="handleClick"
        />
        <template #fallback>
          <div class="size-full bg-black"></div>
        </template>
      </ClientOnly>

      <ExamplesEarthquakeGlobeInfoPanel
        :quake="selectedQuake"
        :magnitude-bar-width="magnitudeBarWidth"
        :depth-bar-width="depthBarWidth"
        :formatted-time="formattedTime"
        @close="clearSelection"
      />
      <ExamplesEarthquakeGlobeLoadingOverlay v-if="loading" />
    </div>
  </ComponentDemo>
</template>

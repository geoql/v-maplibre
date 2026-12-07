<script setup lang="ts">
  usePageGeo({
    title: 'Interpolate Heatmap - mapcn-vue Examples',
    description:
      'IDW interpolated heatmap showing real-time temperature data from OpenWeatherMap.',
  });

  defineOgImage('SiteDoc', {
    title: 'Interpolate Heatmap',
    description:
      'IDW interpolated heatmap showing real-time temperature data from OpenWeatherMap.',
    category: 'MapLibre',
  });

  const { isLoading, error, codeExample, onMapLoaded } =
    useInterpolateHeatmap();
</script>

<template>
  <ComponentDemo
    title="Interpolate Heatmap"
    description="Real-time global temperature visualization using IDW (Inverse Distance Weighting) interpolation with live data from OpenWeatherMap."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <ExamplesInterpolateHeatmapMapContainer
      :is-loading="isLoading"
      :error="error"
      @loaded="onMapLoaded"
    />
  </ComponentDemo>
</template>

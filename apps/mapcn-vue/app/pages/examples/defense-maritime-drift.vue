<script setup lang="ts">
  usePageGeo({
    title: 'SAR / Spill Drift Trajectory - mapcn-vue Examples',
    description:
      'Monte-Carlo stochastic drift modeling for search-and-rescue and oil-spill response. deck.gl-over-MapLibre with particle advection, probability cone, and animated trails.',
  });

  defineOgImage('SiteDoc', {
    title: 'SAR / Spill Drift Trajectory',
    description:
      'Stochastic drift modeling with Monte-Carlo particle advection under wind and current forces.',
    category: 'Examples',
  });

  const {
    mode,
    currentTime,
    showHeatmap,
    datumLng,
    datumLat,
    probabilityHull,
    particlePositionData,
    tripData,
    vectorData,
    panelProps,
    panelHandlers,
    codeExample,
  } = useMaritimeDriftExample();
</script>

<template>
  <ComponentDemo
    title="SAR / Spill Drift Trajectory"
    description="Monte-Carlo stochastic drift modeling for maritime search-and-rescue (person/liferaft) or oil-spill response. Configure wind/current forces, particle count, and duration — then watch the probability cone emerge from 600-particle advection."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ExamplesDriftMapContainer
        :particle-position-data="particlePositionData"
        :trip-data="tripData"
        :probability-hull="probabilityHull"
        :vector-data="vectorData"
        :datum-lng="datumLng"
        :datum-lat="datumLat"
        :mode="mode"
        :current-time="currentTime"
        :show-heatmap="showHeatmap"
        class="size-full"
      />

      <MapPanel title="Drift">
        <ExamplesDriftControlPanel v-bind="panelProps" v-on="panelHandlers" />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

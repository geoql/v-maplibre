<script setup lang="ts">
  usePageGeo({
    title: 'Clustered Points - mapcn-vue Examples',
    description: 'Cluster large datasets of points.',
  });

  defineOgImage('SiteDoc', {
    title: 'Clustered Points',
    description: 'Cluster large datasets of points.',
    category: 'Examples',
  });

  const {
    showPopup,
    popupCoordinates,
    popupContent,
    generatePoints,
    onMapLoaded,
    handleClusterClick,
    handlePointClick,
    codeExample,
  } = useClusterData();

  const pointsData = generatePoints();

  function closePopup(): void {
    showPopup.value = false;
  }
</script>

<template>
  <ComponentDemo
    title="Clustered Points"
    description="Cluster large datasets of points for better performance. Click on a cluster to expand it, or zoom in to see individual points."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <ExamplesClusterMapContainer
      :points-data="pointsData"
      :show-popup="showPopup"
      :popup-coordinates="popupCoordinates"
      :popup-content="popupContent"
      @loaded="onMapLoaded"
      @cluster-click="handleClusterClick"
      @point-click="handlePointClick"
      @close-popup="closePopup"
    />
  </ComponentDemo>
</template>

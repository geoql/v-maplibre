<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VControlLegend,
  } from '@geoql/v-maplibre';
  import { VLayerDeckglH3Cluster } from '@geoql/v-maplibre/deck.gl';

  usePageGeo({
    title: 'H3 Cluster Layer (deck.gl) - mapcn-vue Examples',
    description: 'Visualize clustered H3 hexagon regions.',
  });

  defineOgImage('SiteDoc', {
    title: 'H3 Cluster Layer (deck.gl)',
    description: 'Visualize clustered H3 hexagon regions.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `h3-cluster-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.78] as [number, number],
    zoom: 10,
    pitch: 45,
    bearing: 0,
  }));

  const {
    h3ClusterData,
    legendItems,
    getHexagons,
    getElevation,
    getFillColor,
    codeExample,
  } = useDeckglH3ClusterExample();
</script>

<template>
  <ComponentDemo
    title="H3 Cluster Layer (deck.gl)"
    description="Render grouped H3 hexagons as merged cluster regions with shared properties."
    :code="codeExample"
    registry="map-deckgl-geo"
    full-width
    class="h-full"
  >
    <div class="size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap :key="mapStyle" :options="mapOptions" class="size-full">
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VControlLegend
            :layer-ids="['h3-cluster-layer']"
            position="bottom-left"
            type="gradient"
            title="Cluster Value"
            :items="legendItems"
            :interactive="false"
          />
          <VLayerDeckglH3Cluster
            id="h3-cluster-layer"
            :data="h3ClusterData"
            :get-hexagons="getHexagons"
            :get-fill-color="getFillColor"
            :get-elevation="getElevation"
            :extruded="true"
            :pickable="true"
            :auto-highlight="true"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

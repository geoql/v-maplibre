<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerDeckglTerrain } from '@geoql/v-maplibre/deck.gl';
  import terrainWorkerUrl from '@loaders.gl/terrain/terrain-worker.js?url';

  usePageGeo({
    title: 'Terrain Layer (deck.gl) - mapcn-vue Examples',
    description: '3D terrain visualization with elevation data.',
  });

  defineOgImage('SiteDoc', {
    title: 'Terrain Layer (deck.gl)',
    description: '3D terrain visualization with elevation data.',
    category: 'deck.gl',
  });

  const { mapStyle } = useMapStyle();
  const { satelliteTiles } = useMapsguruTiles();
  const mapId = useId();

  const mapOptions = computed(() => ({
    container: `terrain-example-${mapId}`,
    style: mapStyle.value,
    center: [-122.4, 37.75] as [number, number],
    zoom: 11,
    pitch: 60,
    bearing: -17,
  }));

  // Terrain tile URL (using Mapzen/AWS terrain tiles)
  const TERRAIN_IMAGE =
    'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
  // The surface texture is the satellite imagery of maps.guru
  // (`satelliteTiles`). maps.guru has no elevation tiles, so the terrain mesh
  // uses the open terrarium tiles above.

  // loaders.gl gets its mesh-building worker from unpkg.com by default. This
  // serves the same file from the installed npm package.
  const TERRAIN_LOAD_OPTIONS = { terrain: { workerUrl: terrainWorkerUrl } };

  const { codeExample } = useDeckglTerrainExample();
</script>

<template>
  <ComponentDemo
    title="Terrain Layer (deck.gl)"
    description="3D terrain visualization using elevation data and surface textures."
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
          <VLayerDeckglTerrain
            id="terrain-layer"
            :elevation-data="TERRAIN_IMAGE"
            :texture="satelliteTiles"
            :load-options="TERRAIN_LOAD_OPTIONS"
            :elevation-decoder="{
              rScaler: 256,
              gScaler: 1,
              bScaler: 1 / 256,
              offset: -32768,
            }"
            :bounds="[-122.5, 37.6, -122.2, 37.9]"
            :pickable="true"
          />
        </VMap>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

<script setup lang="ts">
  import {
    VMap,
    VControlNavigation,
    VControlScale,
    VLayerMaplibreHillshade,
    VSky,
    VTerrain,
  } from '@geoql/v-maplibre';

  usePageGeo({
    title: 'Himalaya 3D Terrain - mapcn-vue Examples',
    description:
      'Native MapLibre 3D terrain from the planet-terrain Terrain-RGB tileset: Garhwal Himalaya relief with hillshade and a maps.guru basemap drape.',
  });

  defineOgImage('SiteDoc', {
    title: 'Himalaya 3D Terrain',
    description:
      'Native MapLibre setTerrain + hillshade from a Terrain-RGB tileset.',
    category: 'MapLibre Layers',
  });

  // Terrain pages pin the LIGHT basemap in both colour modes: the dark
  // high-contrast style renders shaded relief as near-black on near-black,
  // so the 3D terrain is effectively invisible in dark mode.
  const { mapsguruLightStyle } = useMapStyle();
  const mapId = useId();
  const { ready: passReady } = useApiPass();

  const mapOptions = computed(() => ({
    container: `himalaya-terrain-${mapId}`,
    style: mapsguruLightStyle.value,
    center: [79.35, 30.55] as [number, number],
    zoom: 10.3,
    pitch: 64,
    bearing: 35,
    maxPitch: 85,
    maxZoom: 15,
  }));

  const {
    terrainSource,
    hillshadeSource,
    sky,
    exaggeration,
    probedElevation,
    onMapLoaded,
    codeExample,
  } = useHimalayaTerrainExample();
</script>

<template>
  <ComponentDemo
    title="Himalaya 3D Terrain"
    description="Native MapLibre 3D terrain — no three.js, no deck.gl. The planet-terrain Terrain-RGB tileset, shown over the Garhwal Himalaya (Kedarnath, Badrinath, Chaukhamba, Valley of Flowers), drives setTerrain plus a hillshade layer, with the basemap draped over the relief."
    :code="codeExample"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          v-if="passReady"
          :options="mapOptions"
          class="size-full"
          @loaded="onMapLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VSky :sky="sky" />
          <VTerrain
            source="terrain-dem"
            :source-spec="terrainSource"
            :exaggeration="exaggeration"
          />
          <VLayerMaplibreHillshade
            source-id="hillshade-dem"
            layer-id="hillshade"
            :source="hillshadeSource"
            :layer="{ paint: { 'hillshade-exaggeration': 0.6 } }"
          />
        </VMap>
      </ClientOnly>
      <div
        class="bg-background/80 absolute top-3 left-1/2 -translate-x-1/2 rounded-md border px-3 py-1.5 font-mono text-xs backdrop-blur"
        data-testid="elevation-probe"
      >
        <template v-if="probedElevation !== null">
          Kedarnath Temple · {{ probedElevation.toLocaleString() }} m
        </template>
        <template v-else>Loading terrain…</template>
      </div>
    </div>
  </ComponentDemo>
</template>

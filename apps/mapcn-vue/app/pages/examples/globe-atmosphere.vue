<script setup lang="ts">
  import {
    VControlNavigation,
    VControlScale,
    VMap,
    VSky,
  } from '@geoql/v-maplibre';
  import { VLayerStarfield } from '@geoql/v-maplibre/starfield';
  import type { SkySpecification } from 'maplibre-gl';

  usePageGeo({
    title: 'Globe Atmosphere - mapcn-vue Examples',
    description:
      'Interactive dawn, day, dusk, and night atmosphere modes on a 3D globe.',
  });

  defineOgImage('SiteDoc', {
    title: 'Globe Atmosphere',
    description:
      'Interactive dawn, day, dusk, and night atmosphere modes on a 3D globe.',
    category: 'Examples',
  });

  const mapId = useId();
  const {
    currentMode,
    currentPreset,
    sunAzimuth,
    sunAltitude,
    setMode,
    modes,
  } = useGlobeAtmosphere('night');

  const mapOptions = computed(() => ({
    container: `globe-atmosphere-${mapId}`,
    style: {
      version: 8 as const,
      projection: { type: 'globe' as const },
      sources: {
        satellite: {
          type: 'raster' as const,
          tiles: [
            'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg',
          ],
          tileSize: 256,
        },
      },
      layers: [
        { id: 'satellite', type: 'raster' as const, source: 'satellite' },
      ],
      sky: {
        'atmosphere-blend': currentPreset.value.atmosphereBlend,
        'sky-color': currentPreset.value.skyColor,
      },
    },
    center: [0, 20] as [number, number],
    zoom: 1.5,
  }));

  // The sky of the current mode; VSky applies each change to the map.
  const sky = computed<SkySpecification>(() => ({
    'atmosphere-blend': currentPreset.value.atmosphereBlend,
    'sky-color': currentPreset.value.skyColor,
  }));

  const SCRIPT_END = '</' + 'script>';
  const SCRIPT_START = '<' + 'script setup lang="ts">';

  const codeExample = `${SCRIPT_START}
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerStarfield } from '@geoql/v-maplibre/starfield';

                const { sunAzimuth, sunAltitude, setMode, modes, currentMode } =
                useGlobeAtmosphere('night');
              ${SCRIPT_END}

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VLayerStarfield
                    galaxy-texture-url="/milkyway.jpg"
                    :sun-enabled="true"
                    :sun-azimuth="sunAzimuth"
                    :sun-altitude="sunAltitude"
                    before="satellite"
                  />
                  <VControlNavigation position="top-right" />
                </VMap>
                <div class="flex gap-2 mt-4">
                  <button v-for="mode in modes" :key="mode" @click="setMode(mode)">
                    {{ mode }}
                  </button>
                </div>
              </template>`;
</script>

<template>
  <ComponentDemo
    title="Globe Atmosphere"
    description="Switch between dawn, day, dusk, and night modes with matching atmosphere and sun position."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden bg-black">
      <div
        class="absolute left-3 top-3 z-10 flex gap-1.5 rounded-lg border border-white/10 bg-black/70 p-1.5 backdrop-blur-xl"
      >
        <button
          v-for="mode in modes"
          :key="mode"
          class="rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-all"
          :class="
            currentMode === mode
              ? 'bg-white/20 text-white shadow-sm'
              : 'text-white/50 hover:text-white/80'
          "
          @click="setMode(mode)"
        >
          {{ mode }}
        </button>
      </div>

      <ClientOnly>
        <VMap :options="mapOptions" class="size-full">
          <VSky :sky="sky" />
          <VLayerStarfield
            galaxy-texture-url="/milkyway.jpg"
            :star-count="5000"
            :star-size="2.5"
            :sun-enabled="true"
            :sun-azimuth="sunAzimuth"
            :sun-altitude="sunAltitude"
            before="satellite"
          />
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
        </VMap>
        <template #fallback>
          <div class="size-full bg-black"></div>
        </template>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

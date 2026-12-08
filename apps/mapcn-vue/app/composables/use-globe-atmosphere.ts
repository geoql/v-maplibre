import type { SkySpecification } from 'maplibre-gl';
import type { SkyMode, SkyPreset } from '~/types/globe';

const SKY_PRESETS: Record<SkyMode, SkyPreset> = {
  dawn: {
    sun: { azimuth: 90, altitude: -6 },
    skyColor: '#1a0a2e',
    atmosphereBlend: 0.85,
    label: 'Dawn',
  },
  day: {
    sun: { azimuth: 180, altitude: 45 },
    skyColor: '#87CEEB',
    atmosphereBlend: 1,
    label: 'Day',
  },
  dusk: {
    sun: { azimuth: 270, altitude: -3 },
    skyColor: '#2d1b4e',
    atmosphereBlend: 0.85,
    label: 'Dusk',
  },
  night: {
    sun: { azimuth: 0, altitude: -30 },
    skyColor: '#000011',
    atmosphereBlend: 0.8,
    label: 'Night',
  },
};

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerStarfield } from '@geoql/v-maplibre/starfield';

                const { sunAzimuth, sunAltitude, setMode, modes, currentMode } =
                useGlobeAtmosphere('night');
              </script>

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

export function useGlobeAtmosphere(initialMode: SkyMode = 'day') {
  const currentMode = ref<SkyMode>(initialMode);
  const { satelliteTiles } = useMapsguruTiles();

  const currentPreset = computed(() => SKY_PRESETS[currentMode.value]);
  const sunAzimuth = computed(() => currentPreset.value.sun.azimuth);
  const sunAltitude = computed(() => currentPreset.value.sun.altitude);

  function setMode(mode: SkyMode) {
    currentMode.value = mode;
  }

  const modes: SkyMode[] = ['dawn', 'day', 'dusk', 'night'];

  const globeStyle = computed(() => ({
    version: 8 as const,
    projection: { type: 'globe' as const },
    sources: {
      satellite: {
        type: 'raster' as const,
        tiles: [satelliteTiles],
        tileSize: 256,
        maxzoom: MAPSGURU_SATELLITE_MAX_ZOOM,
        attribution: MAPSGURU_SATELLITE_ATTRIBUTION,
      },
    },
    layers: [{ id: 'satellite', type: 'raster' as const, source: 'satellite' }],
    sky: {
      'atmosphere-blend': currentPreset.value.atmosphereBlend,
      'sky-color': currentPreset.value.skyColor,
    },
  }));

  // The sky of the current mode; VSky applies each change to the map.
  const sky = computed<SkySpecification>(() => ({
    'atmosphere-blend': currentPreset.value.atmosphereBlend,
    'sky-color': currentPreset.value.skyColor,
  }));

  return {
    currentMode: readonly(currentMode),
    currentPreset,
    sunAzimuth,
    sunAltitude,
    setMode,
    modes,
    globeStyle,
    sky,
    codeExample: CODE_EXAMPLE,
  };
}

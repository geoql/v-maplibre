import type { MapOptions } from 'maplibre-gl';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerStarfield } from '@geoql/v-maplibre/starfield';
                    // Geocentric sun position (subsolar lng + declination) + local altitude for fading
                    const { sunAzimuth, sunAltitude, localSunAltitude, skyMode } = useSunPosition();
                  </script>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VLayerStarfield
                        galaxy-texture-url="/milkyway.jpg"
                        :sun-enabled="true"
                        :sun-azimuth="sunAzimuth"
                        :sun-altitude="sunAltitude"
                        :fade-altitude="localSunAltitude"
                        before="satellite"
                      />
                      <VControlNavigation position="top-right" />
                    </VMap>
                    <p>Current mode: {{ skyMode }}</p>
                  </template>`;

export function useGlobeDayNightExample() {
  const mapId = useId();
  const { sunAzimuth, sunAltitude, localSunAltitude, skyMode } =
    useSunPosition();

  const mapOptions = computed<MapOptions>(() => ({
    container: `globe-day-night-${mapId}`,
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
        'atmosphere-blend': [
          'interpolate',
          ['linear'],
          ['zoom'],
          0,
          1,
          5,
          1,
          7,
          0,
        ],
      },
    },
    center: [0, 20] as [number, number],
    zoom: 1.5,
  }));

  return {
    mapOptions,
    sunAzimuth,
    sunAltitude,
    localSunAltitude,
    skyMode,
    codeExample: CODE_EXAMPLE,
  };
}

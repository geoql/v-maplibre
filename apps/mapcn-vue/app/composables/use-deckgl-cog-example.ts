import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { Map } from 'maplibre-gl';
import type { CogLoadOptions } from '~/types/deckgl-cog';

const COG_URL =
  'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/36/Q/WD/2020/7/S2A_36QWD_20200701_0_L2A/TCI.tif';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'vegetation', label: 'Vegetation', color: '#2d7d3e' },
  { value: 'water', label: 'Water', color: '#1a5fb4' },
  { value: 'urban', label: 'Urban / Built-up', color: '#9a9996' },
  { value: 'bare-soil', label: 'Bare Soil', color: '#c8a260' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerCog } from '@geoql/v-maplibre/geotiff';

                  const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                    center: [31.5, 30.0], // Egypt/Nile area
                    zoom: 8,
                  };

                  // Sentinel-2 RGB imagery COG
                  const COG_URL = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/36/Q/WD/2020/7/S2A_36QWD_20200701_0_L2A/TCI.tif';
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerCog
                        id="cog-layer"
                        :geotiff="COG_URL"
                      />
                    </VMap>
                  </template>`;

export function useDeckglCogExample() {
  const mapInstance = shallowRef<Map | null>(null);

  const onMapLoaded = (map: Map) => {
    mapInstance.value = map;
  };

  const handleGeotiffLoad = (_tiff: unknown, options: CogLoadOptions) => {
    console.log(
      '[COG Example] GeoTIFF loaded, bounds:',
      options.geographicBounds,
    );
    const { west, south, east, north } = options.geographicBounds;
    mapInstance.value?.fitBounds(
      [
        [west, south],
        [east, north],
      ],
      { padding: 40, duration: 1000 },
    );
  };

  return {
    cogUrl: COG_URL,
    legendItems: LEGEND_ITEMS,
    onMapLoaded,
    handleGeotiffLoad,
    codeExample: CODE_EXAMPLE,
  };
}

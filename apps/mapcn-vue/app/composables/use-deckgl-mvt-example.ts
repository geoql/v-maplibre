import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { MVTFeature } from '~/types/mvt';

// The TileJSON of OpenFreeMap. Its tile URL has a release name that changes
// each week; `planet/{z}/{x}/{y}.pbf` without the name answers with an empty
// tile. deck.gl reads the tile URL from the TileJSON.
const MVT_URL = 'https://tiles.openfreemap.org/planet';

const getFillColor = (f: unknown): [number, number, number, number] => {
  const feature = f as MVTFeature;
  const layer = feature.properties?.layerName;
  if (layer === 'building') return [74, 80, 87, 200];
  if (layer === 'water') return [64, 164, 223, 200];
  if (layer === 'park') return [76, 175, 80, 200];
  return [200, 200, 200, 100];
};

const getLineColor = (): [number, number, number] => [255, 255, 255];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'building', label: 'Building', color: '#4a5057' },
  { value: 'water', label: 'Water', color: '#40a4df' },
  { value: 'park', label: 'Park', color: '#4caf50' },
  { value: 'other', label: 'Other', color: '#c8c8c8' },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglMVT } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                  center: [-74.01, 40.707],
                  zoom: 14,
                  pitch: 45,
                  };

                  // OpenFreeMap vector tiles (OpenMapTiles schema). This is the TileJSON:
                  // the tile URL in it has a release name that changes each week.
                  const MVT_URL = 'https://tiles.openfreemap.org/planet';

                  // Serve the loaders.gl worker from your app, not from unpkg.com.
                  import mvtWorkerUrl from '@loaders.gl/mvt/mvt-worker.js?url';
                  const loadOptions = { mvt: { workerUrl: mvtWorkerUrl } };

                  const getFillColor = (f) => {
                  const layer = f.properties?.layerName;
                  if (layer === 'building') return [74, 80, 87, 200];
                  if (layer === 'water') return [64, 164, 223, 200];
                  if (layer === 'park') return [76, 175, 80, 200];
                  return [200, 200, 200, 100];
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglMVT
                      id="mvt-layer"
                      :data="MVT_URL"
                      :load-options="loadOptions"
                      :get-fill-color="getFillColor"
                      :get-line-color="[255, 255, 255]"
                      :line-width-min-pixels="1"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;

export function useDeckglMvtExample() {
  return {
    mvtUrl: MVT_URL,
    getFillColor,
    getLineColor,
    legendItems: LEGEND_ITEMS,
    codeExample: CODE_EXAMPLE,
  };
}

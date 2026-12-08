import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { MVTFeature } from '~/types/mvt';

// The vector tiles of maps.guru use the Protomaps schema. These kinds of its
// `landuse` layer are green areas.
const GREEN_LANDUSE_KINDS = new Set([
  'park',
  'garden',
  'grass',
  'playground',
  'pitch',
]);

const getFillColor = (f: unknown): [number, number, number, number] => {
  const feature = f as MVTFeature;
  const layer = feature.properties?.layerName;
  const kind = feature.properties?.kind;
  if (layer === 'buildings') return [74, 80, 87, 200];
  if (layer === 'water') return [64, 164, 223, 200];
  if (layer === 'landuse' && kind && GREEN_LANDUSE_KINDS.has(kind)) {
    return [76, 175, 80, 200];
  }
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

                  // maps.guru vector tiles (Protomaps schema), up to zoom 15.
                  const MVT_URL = 'https://tiles.maps.guru/v1/planet-vector/{z}/{x}/{y}.pbf?key=YOUR_MAPS_GURU_API_KEY';
                  const GREEN_KINDS = new Set(['park', 'garden', 'grass', 'playground', 'pitch']);

                  // Serve the loaders.gl worker from your app, not from unpkg.com.
                  import mvtWorkerUrl from '@loaders.gl/mvt/mvt-worker.js?url';
                  const loadOptions = { mvt: { workerUrl: mvtWorkerUrl } };

                  const getFillColor = (f) => {
                  const layer = f.properties?.layerName;
                  if (layer === 'buildings') return [74, 80, 87, 200];
                  if (layer === 'water') return [64, 164, 223, 200];
                  if (layer === 'landuse' && GREEN_KINDS.has(f.properties?.kind)) return [76, 175, 80, 200];
                  return [200, 200, 200, 100];
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglMVT
                      id="mvt-layer"
                      :data="MVT_URL"
                      :max-zoom="15"
                      :load-options="loadOptions"
                      :get-fill-color="getFillColor"
                      :get-line-color="[255, 255, 255]"
                      :line-width-min-pixels="1"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;

export function useDeckglMvtExample() {
  const { vectorTiles } = useMapsguruTiles();

  return {
    mvtUrl: vectorTiles,
    mvtMaxZoom: MAPSGURU_VECTOR_MAX_ZOOM,
    getFillColor,
    getLineColor,
    legendItems: LEGEND_ITEMS,
    codeExample: CODE_EXAMPLE,
  };
}

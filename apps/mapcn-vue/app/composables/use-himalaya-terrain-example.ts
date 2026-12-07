import type {
  Map,
  RasterDEMSourceSpecification,
  SkySpecification,
} from 'maplibre-gl';

const EXAGGERATION = 1.25;

// Kedarnath Temple — a stable, known summit-town elevation (~3,583 m SRTM)
// used as the live probe demonstrating queryTerrainElevation.
const KEDARNATH: [number, number] = [79.0669, 30.7346];

// TileJSON from this site's demo-assets proxy: the Worker holds the API
// key, so the browser only ever sees proxy URLs.
const CODE_EXAMPLE = `<script setup lang="ts">
                import {
                  VMap,
                  VControlNavigation,
                  VLayerMaplibreHillshade,
                  VSky,
                  VTerrain,
                } from '@geoql/v-maplibre';
                import type { RasterDEMSourceSpecification } from 'maplibre-gl';

                // TileJSON for a Terrain-RGB raster-dem tileset.
                const terrainUrl = 'https://tiles.example.com/terrain.json';

                // Two separate raster-dem sources: one drives setTerrain,
                // the other backs the hillshade layer.
                const terrainSource: RasterDEMSourceSpecification = {
                  type: 'raster-dem',
                  url: terrainUrl,
                  tileSize: 512,
                  encoding: 'mapbox',
                };
                const hillshadeSource: RasterDEMSourceSpecification = {
                  ...terrainSource,
                };

                const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
                  center: [79.35, 30.55],
                  zoom: 10.3,
                  pitch: 64,
                  bearing: 35,
                  maxPitch: 85,
                };
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VControlNavigation position="top-right" />
                  <VSky
                    :sky="{
                      'sky-color': '#8fbdf0',
                      'sky-horizon-blend': 0.6,
                      'horizon-color': '#dfeaf6',
                      'horizon-fog-blend': 0.7,
                      'fog-color': '#eaf1f8',
                      'fog-ground-blend': 0.6,
                    }"
                  />
                  <VTerrain
                    source="terrain-dem"
                    :source-spec="terrainSource"
                    :exaggeration="1.25"
                  />
                  <VLayerMaplibreHillshade
                    source-id="hillshade-dem"
                    layer-id="hillshade"
                    :source="hillshadeSource"
                    :layer="{ paint: { 'hillshade-exaggeration': 0.6 } }"
                  />
                </VMap>
              </template>`;

export function useHimalayaTerrainExample() {
  const { himalayaTerrainTileJson: terrainUrl } = useDemoAssets();

  // Two separate raster-dem sources: MapLibre cannot reliably drive both
  // setTerrain and a hillshade layer from one source. Bounds / zoom range
  // come from the TileJSON — never hardcoded here. The attribution is set explicitly: MapLibre lets the
  // source spec override the archive's TileJSON fields, so the map credit
  // never depends on whatever the archive metadata says.
  const TERRAIN_ATTRIBUTION = 'Garhwal Himalaya terrain';

  const terrainSource: RasterDEMSourceSpecification = {
    type: 'raster-dem',
    url: terrainUrl,
    tileSize: 512,
    encoding: 'mapbox',
    attribution: TERRAIN_ATTRIBUTION,
  };

  const hillshadeSource: RasterDEMSourceSpecification = {
    type: 'raster-dem',
    url: terrainUrl,
    tileSize: 512,
    encoding: 'mapbox',
    attribution: TERRAIN_ATTRIBUTION,
  };

  // At pitch 64 the terrain meets empty canvas without a sky, so the horizon
  // reads as a hard black void. fog-color needs 3D terrain to have any effect.
  const sky: SkySpecification = {
    'sky-color': '#8fbdf0',
    'sky-horizon-blend': 0.6,
    'horizon-color': '#dfeaf6',
    'horizon-fog-blend': 0.7,
    'fog-color': '#eaf1f8',
    'fog-ground-blend': 0.6,
  };

  const probedElevation = ref<number | null>(null);
  let pollTimer: ReturnType<typeof setInterval> | null = null;

  const stopPolling = () => {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = null;
  };

  const onMapLoaded = (map: Map) => {
    stopPolling();
    let attempts = 0;
    pollTimer = setInterval(() => {
      attempts += 1;
      // queryTerrainElevation returns exaggerated metres, and reports 0 until
      // the DEM tile covering the point has actually loaded — so a zero is a
      // "not ready yet" signal, not a real sea-level reading in the Himalaya.
      const exaggerated = map.queryTerrainElevation(KEDARNATH);
      if (typeof exaggerated === 'number' && exaggerated > 0) {
        probedElevation.value = Math.round(exaggerated / EXAGGERATION);
        stopPolling();
      } else if (attempts > 60) {
        stopPolling();
      }
    }, 500);
  };

  onBeforeUnmount(() => {
    if (pollTimer) clearInterval(pollTimer);
  });

  return {
    terrainSource,
    hillshadeSource,
    sky,
    exaggeration: EXAGGERATION,
    probedElevation,
    onMapLoaded,
    codeExample: CODE_EXAMPLE,
  };
}

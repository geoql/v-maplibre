/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerDeckglTile } from '@geoql/v-maplibre/deck.gl';
                    import { BitmapLayer } from '@deck.gl/layers';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                    center: [0, 0],
                    zoom: 2,
                    };

                    // maps.guru satellite tiles (256 px), up to zoom 13.
                    const TILE_URL = 'https://tiles.maps.guru/v1/planet-raster/{z}/{x}/{y}.jpg?key=YOUR_MAPS_GURU_API_KEY';

                    const renderSubLayers = (props) => {
                    const { tile: { boundingBox }, data } = props;
                    const [min, max] = boundingBox;

                    return new BitmapLayer({
                      ...props,
                      data: undefined,
                      image: data,
                      bounds: [min[0], min[1], max[0], max[1]],
                    });
                    };
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VLayerDeckglTile
                        id="tile-layer"
                        :data="TILE_URL"
                        :render-sub-layers="renderSubLayers"
                        :min-zoom="0"
                        :max-zoom="13"
                        :tile-size="256"
                      />
                    </VMap>
                  </template>`;

export function useDeckglTileExample() {
  const { satelliteTiles } = useMapsguruTiles();

  return {
    tileUrl: satelliteTiles,
    tileMaxZoom: MAPSGURU_SATELLITE_MAX_ZOOM,
    codeExample: CODE_EXAMPLE,
  };
}

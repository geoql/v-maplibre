// OpenTopoMap raster tiles (256 px, CORS enabled, no API key).
// The previous OpenStreetMap tile endpoint rejects requests without a
// Referer (the app sends none) and answers with the "Access blocked"
// placeholder tile, so the layer had nothing to draw.
const TILE_URL = 'https://a.tile.opentopomap.org/{z}/{x}/{y}.png';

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

                    const TILE_URL = 'https://a.tile.opentopomap.org/{z}/{x}/{y}.png';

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
                        :max-zoom="19"
                        :tile-size="256"
                      />
                    </VMap>
                  </template>`;

export function useDeckglTileExample() {
  return { tileUrl: TILE_URL, codeExample: CODE_EXAMPLE };
}

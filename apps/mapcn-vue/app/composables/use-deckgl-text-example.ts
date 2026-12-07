import type { TextLabel } from '~/types/deckgl-text';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerDeckglText } from '@geoql/v-maplibre/deck.gl';

                const mapOptions = {
                style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                center: [-122.4, 37.78],
                zoom: 12,
                };

                const textData = [
                { coordinates: [-122.42, 37.78], name: 'Downtown' },
                { coordinates: [-122.38, 37.79], name: 'Marina District' },
                // ... more labels
                ];
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VControlNavigation position="top-right" />
                  <VLayerDeckglText
                    id="text-layer"
                    :data="textData"
                    :get-position="(d) => d.coordinates"
                    :get-text="(d) => d.name"
                    :get-size="20"
                    :get-color="[255, 255, 255, 255]"
                    font-family="Arial"
                    :pickable="true"
                  />
                </VMap>
              </template>`;

const TEXT_DATA: TextLabel[] = [
  { coordinates: [-122.42, 37.78], name: 'Downtown' },
  { coordinates: [-122.38, 37.79], name: 'Marina District' },
  { coordinates: [-122.4, 37.76], name: 'Mission Bay' },
  { coordinates: [-122.44, 37.8], name: 'Presidio' },
  { coordinates: [-122.36, 37.77], name: 'Potrero Hill' },
  { coordinates: [-122.41, 37.82], name: "Fisherman's Wharf" },
  { coordinates: [-122.39, 37.74], name: 'Bayview' },
  { coordinates: [-122.45, 37.79], name: 'Richmond' },
  { coordinates: [-122.43, 37.775], name: 'SOMA' },
];

const getPosition = (d: unknown) => (d as TextLabel).coordinates;
const getText = (d: unknown) => (d as TextLabel).name;

export function useDeckglTextExample() {
  return {
    textData: TEXT_DATA,
    getPosition,
    getText,
    codeExample: CODE_EXAMPLE,
  };
}

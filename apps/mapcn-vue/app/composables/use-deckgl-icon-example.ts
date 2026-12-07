import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { IconData } from '~/types/deckgl-icon';

// Icon atlas mapping
const ICON_MAPPING = {
  marker: { x: 0, y: 0, width: 128, height: 128, mask: true },
};

// Generate icon data (points of interest)
const ICON_DATA = [
  { position: [-122.42, 37.78], name: 'Location A', color: [255, 140, 0] },
  { position: [-122.38, 37.79], name: 'Location B', color: [0, 200, 150] },
  { position: [-122.4, 37.76], name: 'Location C', color: [138, 43, 226] },
  { position: [-122.44, 37.8], name: 'Location D', color: [255, 99, 71] },
  { position: [-122.36, 37.77], name: 'Location E', color: [30, 144, 255] },
  { position: [-122.41, 37.82], name: 'Location F', color: [255, 215, 0] },
  { position: [-122.39, 37.74], name: 'Location G', color: [50, 205, 50] },
  { position: [-122.45, 37.79], name: 'Location H', color: [255, 20, 147] },
];

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'loc-a', label: 'Location A', color: '#ff8c00' },
  { value: 'loc-b', label: 'Location B', color: '#00c896' },
  { value: 'loc-c', label: 'Location C', color: '#8a2be2' },
  { value: 'loc-d', label: 'Location D', color: '#ff6347' },
  { value: 'loc-e', label: 'Location E', color: '#1e90ff' },
  { value: 'loc-f', label: 'Location F', color: '#ffd700' },
  { value: 'loc-g', label: 'Location G', color: '#32cd32' },
  { value: 'loc-h', label: 'Location H', color: '#ff1493' },
];

const getPosition = (d: unknown) => (d as IconData).position;
const getColor = (d: unknown) => (d as IconData).color;
const getIcon = () => 'marker';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglIcon } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-122.4, 37.78],
                  zoom: 12,
                  };

                  const ICON_MAPPING = {
                  marker: { x: 0, y: 0, width: 128, height: 128, mask: true },
                  };

                  const iconData = [
                  { position: [-122.42, 37.78], name: 'Location A', color: [255, 140, 0] },
                  { position: [-122.38, 37.79], name: 'Location B', color: [0, 200, 150] },
                  // ... more points
                  ];
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglIcon
                      id="icon-layer"
                      :data="iconData"
                      :get-position="(d) => d.position"
                      :get-icon="() => 'marker'"
                      :get-color="(d) => d.color"
                      :get-size="40"
                      :icon-atlas="'https://raw.githubusercontent.com/visgl/deck.gl-data/master/website/icon-atlas.png'"
                      :icon-mapping="ICON_MAPPING"
                      :pickable="true"
                    />
                  </VMap>
                </template>`;

export function useDeckglIconExample() {
  return {
    iconMapping: ICON_MAPPING,
    iconData: ICON_DATA,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getColor,
    getIcon,
    codeExample: CODE_EXAMPLE,
  };
}

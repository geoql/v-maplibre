import type { CategoryLegendItem } from '@geoql/v-maplibre';

// NLCD Land Cover COG - 1.3GB file streamed efficiently via COG tiling
// Shows land use classification across the continental US
const COG_URL =
  'https://s3.us-east-1.amazonaws.com/ds-deck.gl-raster-public/cog/Annual_NLCD_LndCov_2024_CU_C1V1.tif';

const MAP_LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'open-water', label: 'Open Water', color: '#466b9f' },
  { value: 'ice-snow', label: 'Perennial Ice/Snow', color: '#d1def8' },
  { value: 'dev-open', label: 'Developed, Open Space', color: '#dec5c5' },
  { value: 'dev-low', label: 'Developed, Low Intensity', color: '#d99282' },
  {
    value: 'dev-med',
    label: 'Developed, Medium Intensity',
    color: '#eb0000',
  },
  { value: 'dev-high', label: 'Developed, High Intensity', color: '#ab0000' },
  { value: 'barren', label: 'Barren Land', color: '#b3ac9f' },
  { value: 'deciduous', label: 'Deciduous Forest', color: '#68ab5f' },
  { value: 'evergreen', label: 'Evergreen Forest', color: '#1c5f2c' },
  { value: 'mixed-forest', label: 'Mixed Forest', color: '#b5c58f' },
  { value: 'shrub', label: 'Shrub/Scrub', color: '#ccb879' },
  { value: 'grassland', label: 'Grassland/Herbaceous', color: '#dfdfc2' },
  { value: 'pasture', label: 'Pasture/Hay', color: '#dcd939' },
  { value: 'crops', label: 'Cultivated Crops', color: '#ab6c28' },
  { value: 'woody-wetlands', label: 'Woody Wetlands', color: '#b8d9eb' },
  {
    value: 'herbaceous-wetlands',
    label: 'Emergent Herbaceous Wetlands',
    color: '#6c9fb8',
  },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VLayerCog } from '@geoql/v-maplibre/geotiff';

                    const mapOptions = {
                      style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                      center: [-98.5, 39.8], // Continental US
                      zoom: 4,
                    };

                    // NLCD Land Cover COG with automatic colormap
                    const COG_URL = 'https://s3.us-east-1.amazonaws.com/.../NLCD_LndCov.tif';
                    </script>

                    <template>
                      <VMap :options="mapOptions" class="h-125 w-full">
                        <VControlNavigation position="top-right" />
                        <VLayerCog
                          id="landcover-layer"
                          :geotiff="COG_URL"
                        />
                      </VMap>
                    </template>`;

export function useDeckglLandcoverExample() {
  return {
    cogUrl: COG_URL,
    mapLegendItems: MAP_LEGEND_ITEMS,
    codeExample: CODE_EXAMPLE,
  };
}

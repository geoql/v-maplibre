import type { Map } from 'maplibre-gl';
import type { ComparisonLoadOptions } from '~/types/deckgl-comparison';

// Sentinel-2 L2A true-colour (TCI) cloud-optimised GeoTIFFs for MGRS tile
// 18TXQ (northern Vermont). Scene ids come from the Element84 earth-search
// STAC API (https://earth-search.aws.element84.com/v1) — the previous
// S2A_18TXQ_20180915 / S2B_18TXQ_20240920 scenes no longer exist in the
// bucket and returned 404. Both scenes use granule sequence `_0` so the two
// layers cover exactly the same footprint.
const BEFORE_COG =
  'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/18/T/XQ/2018/9/S2B_18TXQ_20180930_0_L2A/TCI.tif';
const AFTER_COG =
  'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/18/T/XQ/2024/9/S2B_18TXQ_20240928_0_L2A/TCI.tif';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
import { VMap, VControlNavigation } from '@geoql/v-maplibre';
import { VLayerCog } from '@geoql/v-maplibre/geotiff';
import { Slider } from '#shell/components/ui/slider';

const BEFORE_COG = 'https://.../S2A_2018.tif';
const AFTER_COG  = 'https://.../S2B_2024.tif';

const splitPosition = ref<[number]>([50]);

const mapOptions = {
  style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
  center: [-73.0, 44.5],
  zoom: 8,
};
</script>

<template>
  <div class="relative">
    <VMap :options="mapOptions" class="h-125 w-full">
      <VControlNavigation position="top-right" />
      <VLayerCog id="before" :geotiff="BEFORE_COG" />
      <VLayerCog
        id="after"
        :geotiff="AFTER_COG"
        :bounds-clip="{ leftRatio: splitPosition[0] / 100 }"
      />
    </VMap>
    <Slider v-model="splitPosition" :min="0" :max="100" />
  </div>
</template>`;

export function useDeckglComparisonExample() {
  const mapInstance = shallowRef<Map | null>(null);

  const onMapLoaded = (map: Map) => {
    mapInstance.value = map;
  };

  const handleGeotiffLoad = (
    _tiff: unknown,
    options: ComparisonLoadOptions,
  ) => {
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
    beforeCog: BEFORE_COG,
    afterCog: AFTER_COG,
    onMapLoaded,
    handleGeotiffLoad,
    codeExample: CODE_EXAMPLE,
  };
}

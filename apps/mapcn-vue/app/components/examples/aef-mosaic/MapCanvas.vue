<script setup lang="ts">
  import { VControlNavigation, VControlScale, VMap } from '@geoql/v-maplibre';
  import { VLayerZarr } from '@geoql/v-maplibre/geotiff';
  import type { AefMapCanvasEmits, AefMapCanvasProps } from '~/types/zarr';

  defineProps<AefMapCanvasProps>();
  const emit = defineEmits<AefMapCanvasEmits>();
</script>

<template>
  <VMap
    :key="mapKey"
    :options="mapOptions"
    class="size-full"
    @loaded="emit('loaded', $event)"
  >
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
    <VLayerZarr
      v-if="zarrNode"
      id="aef-mosaic"
      :node="zarrNode"
      :selection="selection"
      :metadata="rootAttrs"
      :get-tile-data="getTileData"
      :render-tile="renderTile"
    />
  </VMap>
</template>

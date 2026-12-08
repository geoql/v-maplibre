<script setup lang="ts">
  import { VMap, VControlScale } from '@geoql/v-maplibre';
  import { VLayerStarfield } from '@geoql/v-maplibre/starfield';

  const { isHeadlessScanner, mapOptions, onMapLoaded } = useDeliveryDemo();
</script>

<template>
  <div
    v-if="isHeadlessScanner"
    class="flex size-full items-center justify-center bg-muted font-mono text-xs text-muted-foreground"
  >
    Global delivery arcs demo
  </div>
  <VMap v-else :options="mapOptions" class="size-full" @loaded="onMapLoaded">
    <VLayerStarfield
      galaxy-texture-url="/milkyway.jpg"
      :star-count="4000"
      :star-size="2.0"
      before="satellite"
    />
    <VControlScale position="bottom-left" />
  </VMap>
</template>

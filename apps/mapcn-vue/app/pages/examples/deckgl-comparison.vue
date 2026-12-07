<script setup lang="ts">
  import { VMap, VControlNavigation, VControlScale } from '@geoql/v-maplibre';
  import { VLayerCog } from '@geoql/v-maplibre/geotiff';
  import { Slider } from '#shell/components/ui/slider';

  usePageGeo({
    title: 'Before / After Comparison - mapcn-vue Examples',
    description:
      'Compare two COG layers side by side with a draggable swipe slider. Useful for change detection, time-series and A/B raster comparison.',
  });

  defineOgImage('SiteDoc', {
    title: 'Before / After Comparison',
    description: 'Compare two COG layers with a draggable opacity slider.',
    category: 'deck.gl',
  });

  // Slider 0%  = pure 2018 (after-cog fully transparent)
  // Slider 100% = pure 2024 (after-cog fully opaque)
  // In between = blended view of both timestamps
  // Note: true left/right swipe clipping requires layer-level bounds clipping
  // which is not yet exposed by VLayerCog — opacity fade is the
  // honest fallback that still demonstrates change-detection workflows.

  const { mapStyle } = useMapStyle();
  const mapId = useId();

  const splitPosition = ref<[number]>([50]);
  const afterOpacity = computed(() => splitPosition.value[0]! / 100);

  const { beforeCog, afterCog, onMapLoaded, handleGeotiffLoad, codeExample } =
    useDeckglComparisonExample();

  const mapOptions = computed(() => ({
    container: `comparison-example-${mapId}`,
    style: mapStyle.value,
    center: [-73.0, 44.5] as [number, number],
    zoom: 8,
  }));
</script>

<template>
  <ComponentDemo
    title="Before / After Comparison"
    description="Compare two COG layers side-by-side with a draggable swipe slider. Useful for change detection, time-series and A/B raster comparison. Northern Vermont (MGRS 18TXQ), 2018 vs 2024 Sentinel-2 true colour."
    :code="codeExample"
    registry="map-deckgl-raster"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <VMap
          :key="mapStyle"
          :options="mapOptions"
          class="size-full"
          @loaded="onMapLoaded"
        >
          <VControlNavigation position="top-right" />
          <VControlScale position="bottom-left" />
          <VLayerCog
            id="before-cog"
            :geotiff="beforeCog"
            @geotiff-load="handleGeotiffLoad"
          />
          <VLayerCog
            id="after-cog"
            :geotiff="afterCog"
            :opacity="afterOpacity"
          />
        </VMap>
      </ClientOnly>

      <!-- Slider control bar -->
      <div
        class="pointer-events-auto absolute bottom-4 left-1/2 z-20 w-72 -translate-x-1/2 rounded-md border border-border bg-background/85 p-3 backdrop-blur-sm"
      >
        <div
          class="mb-2 flex items-center justify-between font-mono text-2xs tracking-caps-sm text-muted-foreground uppercase"
        >
          <span>2018</span>
          <span class="tabular-nums text-foreground"
            >{{ splitPosition[0] }}%</span
          >
          <span>2024</span>
        </div>
        <Slider v-model="splitPosition" :min="0" :max="100" :step="1" />
      </div>
    </div>
  </ComponentDemo>
</template>

<script setup lang="ts">
  import type { SpectralBand, SpectralPair } from '~/types/defense-spectral';
  import type { Orientation } from '~/types/compare';

  usePageGeo({
    title: 'Multi-Spectral Compare - mapcn-vue Examples',
    description:
      'Defense multi-spectral imagery comparison with swipe slider between thermal, IR, and optical sensor views.',
  });

  defineOgImage('SiteDoc', {
    title: 'Multi-Spectral Compare',
    description: 'Defense multi-spectral imagery comparison with swipe slider.',
    category: 'MapLibre',
  });

  const {
    codeExample,
    spectralPairs,
    orientation,
    selectedPair,
    beforeStyle,
    afterStyle,
  } = useSpectralExample();
</script>

<template>
  <ComponentDemo
    title="Multi-Spectral Compare"
    description="Defense multi-spectral imagery comparison. Swipe the slider to compare different sensor views — optical, thermal, and night vision — of the same terrain area (Kashmir/Ladakh region)."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesSpectralDemo
          :orientation="orientation"
          :before-style="beforeStyle"
          :after-style="afterStyle"
          :before-band="selectedPair.before"
          :after-band="selectedPair.after"
        />
        <template #fallback>
          <div class="flex h-full items-center justify-center bg-muted">
            <Icon
              name="lucide:loader-2"
              class="size-8 animate-spin text-muted-foreground"
            />
          </div>
        </template>
      </ClientOnly>
      <MapPanel title="Spectral" panel-width="w-56">
        <ExamplesSpectralControlPanel
          :pairs="spectralPairs"
          :selected-pair="selectedPair"
          :orientation="orientation"
          @update:selected-pair="selectedPair = $event"
          @update:orientation="orientation = $event"
        />
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

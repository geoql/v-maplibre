import type { SpectralBand, SpectralPair } from '~/types/defense-spectral';
import type { Orientation } from '~/types/compare';

const SPECTRAL_PAIRS: [SpectralPair, ...SpectralPair[]] = [
  {
    id: 'vis-therm',
    label: 'Visual / Thermal',
    before: 'visual',
    after: 'thermal',
  },
  {
    id: 'vis-nv',
    label: 'Visual / Night Vision',
    before: 'visual',
    after: 'nightvision',
  },
  {
    id: 'therm-nv',
    label: 'Thermal / Night Vision',
    before: 'thermal',
    after: 'nightvision',
  },
];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
  import { Compare } from '@geoql/maplibre-gl-compare';
  import '@geoql/maplibre-gl-compare/style.css';
  import { VMap } from '@geoql/v-maplibre';

  const beforeStyle = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';
  const afterStyle = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
</script>

<template>
  <div ref="containerRef" class="relative h-125 w-full">
    <VMap :options="{ style: beforeStyle, center: [77.5, 34.0], zoom: 10 }" class="absolute inset-0" />
    <VMap :options="{ style: afterStyle, center: [77.5, 34.0], zoom: 10 }" class="absolute inset-0" />
  </div>
</template>`;

export function useSpectralExample() {
  const config = useRuntimeConfig();
  const key = config.public.mapsguruApiKey;

  const bandStyles: Record<SpectralBand, string> = {
    visual: `https://maps.guru/api/v1/styles/standard/light/style.json?key=${key}`,
    thermal: `https://maps.guru/api/v1/styles/standard/high_contrast/style.json?key=${key}`,
    nightvision: `https://maps.guru/api/v1/styles/standard/dark/style.json?key=${key}`,
  };

  const orientation = ref<Orientation>('vertical');
  const selectedPair = ref<SpectralPair>(SPECTRAL_PAIRS[0]);
  const beforeStyle = computed(() => bandStyles[selectedPair.value.before]);
  const afterStyle = computed(() => bandStyles[selectedPair.value.after]);

  return {
    codeExample: CODE_EXAMPLE,
    spectralPairs: SPECTRAL_PAIRS,
    orientation,
    selectedPair,
    beforeStyle,
    afterStyle,
  };
}

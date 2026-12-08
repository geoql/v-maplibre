<script setup lang="ts">
  import type {
    SpectralBand,
    SpectralBandLegendProps,
  } from '~/types/defense-spectral';

  defineProps<SpectralBandLegendProps>();

  const BAND_LABELS: Record<SpectralBand, string> = {
    visual: 'Optical/Visual',
    thermal: 'Thermal/IR',
    nightvision: 'Night Vision',
  };

  const BAND_ICONS: Record<SpectralBand, string> = {
    visual: 'lucide:sun',
    thermal: 'lucide:flame',
    nightvision: 'lucide:moon',
  };
</script>

<template>
  <div class="rounded-lg border border-border/50 bg-muted/30 p-3">
    <div class="mb-2 flex items-center gap-2 text-xs font-medium">
      <Icon name="lucide:info" class="size-3.5 text-muted-foreground" />
      Active Bands
    </div>
    <div class="space-y-1.5 text-xs text-muted-foreground">
      <div class="flex items-center gap-2">
        <Icon :name="BAND_ICONS[selectedPair.before]" class="size-3.5" />
        <span>Before: {{ BAND_LABELS[selectedPair.before] }}</span>
      </div>
      <div class="flex items-center gap-2">
        <Icon :name="BAND_ICONS[selectedPair.after]" class="size-3.5" />
        <span>After: {{ BAND_LABELS[selectedPair.after] }}</span>
      </div>
    </div>
  </div>
</template>

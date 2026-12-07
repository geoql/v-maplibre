<script setup lang="ts">
  import type { NaipMosaicDescriptionProps } from '~/types/naip-mosaic';

  const props = defineProps<NaipMosaicDescriptionProps>();
</script>

<template>
  <p class="mb-3 text-xs text-muted-foreground">
    <span v-if="props.loading">Loading STAC items...</span>
    <span v-else-if="props.error" class="text-destructive">{{
      props.error
    }}</span>
    <template v-else>
      Fetched {{ props.itemCount }}
      <a
        href="https://stacspec.org/en"
        target="_blank"
        rel="noopener noreferrer"
        class="text-primary hover:underline"
        >STAC</a
      >
      Items from
      <a
        href="https://planetarycomputer.microsoft.com"
        target="_blank"
        rel="noopener noreferrer"
        class="text-primary hover:underline"
        >Microsoft Planetary Computer</a
      >.
    </template>
  </p>
  <p class="mb-3 text-xs text-muted-foreground">
    All imagery is rendered client-side with
    <strong>no server involved</strong> using
    <a
      href="https://github.com/developmentseed/deck.gl-raster"
      target="_blank"
      rel="noopener noreferrer"
      class="font-mono text-primary hover:underline"
      >@developmentseed/deck.gl-raster</a
    >.
  </p>
</template>

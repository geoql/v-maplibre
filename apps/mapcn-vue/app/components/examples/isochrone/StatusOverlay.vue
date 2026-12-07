<script setup lang="ts">
  import type { IsochroneStatusOverlayProps } from '~/types/isochrone';

  defineProps<IsochroneStatusOverlayProps>();
</script>

<template>
  <div
    v-if="isLoading"
    class="absolute inset-0 z-10 flex items-center justify-center bg-background/50"
  >
    <div class="flex items-center gap-2 text-sm">
      <Icon name="lucide:loader-2" class="size-4 animate-spin" />
      Calculating travel zones...
    </div>
  </div>

  <div
    v-if="error"
    class="absolute inset-0 z-10 flex items-center justify-center bg-background/80"
  >
    <div class="text-center">
      <Icon
        name="lucide:alert-circle"
        class="mx-auto size-8 text-destructive"
      />
      <p class="mt-2 text-sm text-destructive">{{ error }}</p>
    </div>
  </div>
</template>

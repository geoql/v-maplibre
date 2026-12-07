<script setup lang="ts">
  import type { PromapStatusOverlayProps } from '~/types/promap';

  defineProps<PromapStatusOverlayProps>();
</script>

<template>
  <!-- Loading overlay -->
  <div
    v-if="isLoading"
    class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm"
  >
    <Icon
      name="lucide:loader-2"
      class="mb-3 size-8 animate-spin text-primary"
    />
    <p class="text-sm font-medium text-muted-foreground">
      {{ loadingMessage || 'Loading...' }}
    </p>
    <p class="mt-1 text-xs text-muted-foreground/60">
      26,000+ ZIP codes with real Zillow data
    </p>
  </div>

  <!-- Error overlay -->
  <div
    v-if="loadError && !isLoading"
    class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm"
  >
    <Icon name="lucide:alert-circle" class="mb-3 size-8 text-destructive" />
    <p class="text-sm font-medium text-destructive">Failed to load data</p>
    <p class="mt-1 max-w-sm text-center text-xs text-muted-foreground">
      {{ loadError }}
    </p>
  </div>
</template>

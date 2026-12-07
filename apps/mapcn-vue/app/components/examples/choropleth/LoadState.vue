<script setup lang="ts">
  import type { ChoroplethLoadStateProps } from '~/types/choropleth';

  defineProps<ChoroplethLoadStateProps>();
</script>

<template>
  <div
    v-if="isLoading"
    class="flex h-full items-center justify-center bg-muted"
  >
    <div class="text-center">
      <Icon
        name="lucide:loader-2"
        class="mx-auto size-8 animate-spin text-muted-foreground"
      />
      <p class="mt-2 text-sm text-muted-foreground">
        Loading US states data...
      </p>
    </div>
  </div>

  <div
    v-else-if="error"
    class="flex h-full items-center justify-center bg-muted"
  >
    <div class="text-center">
      <Icon
        name="lucide:alert-circle"
        class="mx-auto size-8 text-destructive"
      />
      <p class="mt-2 text-sm text-destructive">{{ error }}</p>
    </div>
  </div>

  <slot v-else />
</template>

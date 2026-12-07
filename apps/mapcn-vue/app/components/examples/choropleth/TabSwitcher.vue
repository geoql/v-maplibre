<script setup lang="ts">
  import type {
    ChoroplethTabSwitcherEmits,
    ChoroplethTabSwitcherProps,
  } from '~/types/choropleth';

  defineProps<ChoroplethTabSwitcherProps>();
  const emit = defineEmits<ChoroplethTabSwitcherEmits>();
</script>

<template>
  <!-- Tab switcher pill -->
  <div
    class="absolute left-3 top-3 z-10 flex gap-1 rounded-lg border border-border/50 bg-background/80 p-1 backdrop-blur-sm"
  >
    <button
      v-for="tab in tabs"
      :key="tab"
      class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
      :class="
        activeTab === tab
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground'
      "
      @click="emit('select', tab)"
    >
      {{ tab === 'maplibre' ? 'MapLibre GL' : 'deck.gl' }}
    </button>
  </div>
</template>

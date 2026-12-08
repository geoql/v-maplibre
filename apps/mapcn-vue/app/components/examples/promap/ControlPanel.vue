<script setup lang="ts">
  import type {
    PromapControlPanelEmits,
    PromapControlPanelProps,
  } from '~/types/promap';
  import { formatPrice } from '~/composables/use-promap-data';

  defineProps<PromapControlPanelProps>();

  const emit = defineEmits<PromapControlPanelEmits>();

  const { searchInput, handleSearchInput, handleSelectResult } =
    usePromapControlPanel(
      (query) => emit('search', query),
      (result) => emit('selectResult', result),
    );
</script>

<template>
  <div class="flex flex-col gap-4 p-4">
    <!-- Title -->
    <div>
      <h3 class="text-sm font-semibold">US Home Price Explorer</h3>
      <p class="mt-0.5 text-caption text-muted-foreground">
        {{ totalPoints.toLocaleString() }} ZIP codes · Quintile-bucketed
      </p>
    </div>

    <ExamplesPromapViewControls
      :view-mode="viewMode"
      :local-view="localView"
      @set-mode="emit('setMode', $event)"
      @toggle-local-view="emit('toggleLocalView')"
    />

    <!-- Search -->
    <div class="relative">
      <label class="mb-1.5 block text-xs font-medium">Search</label>
      <div class="relative">
        <Icon
          name="lucide:search"
          class="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          :value="searchInput"
          type="text"
          placeholder="City, state, or ZIP..."
          class="w-full rounded-md border border-border/50 bg-background py-1.5 pl-8 pr-3 text-xs outline-none placeholder:text-muted-foreground/60 focus:border-primary focus:ring-1 focus:ring-primary/30"
          @input="handleSearchInput"
        />
      </div>
      <!-- Search results dropdown -->
      <div
        v-if="searchResults.length > 0"
        class="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-auto rounded-md border bg-popover shadow-lg"
      >
        <button
          v-for="result in searchResults"
          :key="result.zip"
          class="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-accent"
          @click="handleSelectResult(result)"
        >
          <div>
            <span class="font-medium"
              >{{ result.city }}, {{ result.state }}</span
            >
            <span class="ml-1.5 text-muted-foreground">{{ result.zip }}</span>
          </div>
          <span class="text-muted-foreground">
            {{ formatPrice(result.price) }}
          </span>
        </button>
      </div>
    </div>

    <ExamplesPromapViewportStats :stats="stats" />

    <!-- Data attribution (required by Zillow CC BY 4.0 + SimpleMaps CC BY 4.0) -->
    <div class="border-t border-border/50 pt-3">
      <p class="text-2xs leading-relaxed text-muted-foreground/60">
        Data:
        <a
          href="https://www.zillow.com/research/data/"
          target="_blank"
          rel="noopener"
          class="underline hover:text-muted-foreground"
          >Zillow ZHVI</a
        >
        ·
        <a
          href="https://simplemaps.com/data/us-zips"
          target="_blank"
          rel="noopener"
          class="underline hover:text-muted-foreground"
          >SimpleMaps</a
        >
      </p>
    </div>
  </div>
</template>

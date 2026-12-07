<script setup lang="ts">
  import type { MapPanelCity } from '~/types/map-panel';

  defineProps<{
    cities: MapPanelCity[];
    selected: MapPanelCity;
  }>();

  const emit = defineEmits<{
    select: [city: MapPanelCity];
  }>();
</script>

<template>
  <ul class="flex flex-col gap-1">
    <li v-for="city in cities" :key="city.name">
      <button
        type="button"
        class="flex w-full items-baseline justify-between gap-3 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-muted"
        :class="
          city.name === selected.name
            ? 'bg-muted font-medium text-foreground'
            : 'text-muted-foreground'
        "
        :aria-current="city.name === selected.name ? 'true' : undefined"
        @click="emit('select', city)"
      >
        <span>{{ city.name }}, {{ city.country }}</span>
        <span class="font-mono text-xs tabular-nums">{{
          city.population
        }}</span>
      </button>
    </li>
  </ul>
</template>

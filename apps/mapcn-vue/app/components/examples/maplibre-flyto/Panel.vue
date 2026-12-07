<script setup lang="ts">
  import type {
    FlytoAnimationType,
    MaplibreFlytoPanelEmits,
    MaplibreFlytoPanelProps,
  } from '~/types/maplibre-flyto';

  const props = defineProps<MaplibreFlytoPanelProps>();

  const emit = defineEmits<MaplibreFlytoPanelEmits>();

  const ANIMATION_TYPES: FlytoAnimationType[] = ['flyTo', 'easeTo', 'jumpTo'];
  const OPTION_IDLE = 'border-border bg-background hover:bg-muted';

  const durationModel = computed({
    get: () => props.duration,
    set: (value: number) => emit('update:duration', value),
  });

  function getAnimationTypeClass(type: FlytoAnimationType): string {
    return props.animationType === type
      ? 'border-primary bg-primary text-primary-foreground'
      : OPTION_IDLE;
  }

  function getCityClass(name: string): string {
    return props.currentCity.name === name
      ? 'border-primary bg-primary/10 text-primary'
      : OPTION_IDLE;
  }
</script>

<template>
  <MapPanel title="Fly To" panel-width="w-80">
    <div>
      <div class="mb-4">
        <h3 class="mb-2 text-sm font-medium">Animation Type</h3>
        <div class="flex gap-2">
          <button
            v-for="type in ANIMATION_TYPES"
            :key="type"
            class="rounded-md border px-3 py-1.5 text-sm transition-colors"
            :class="getAnimationTypeClass(type)"
            @click="emit('update:animationType', type)"
          >
            {{ type }}
          </button>
        </div>
      </div>

      <div class="mb-4">
        <h3 class="mb-2 text-sm font-medium">
          Duration: {{ props.duration }}ms
        </h3>
        <input
          v-model.number="durationModel"
          type="range"
          min="500"
          max="5000"
          step="100"
          class="w-full"
        />
      </div>

      <div class="mb-4">
        <h3 class="mb-2 text-sm font-medium">Cities</h3>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="city in props.cities"
            :key="city.name"
            class="rounded-md border px-3 py-1.5 text-sm transition-colors"
            :class="getCityClass(city.name)"
            @click="emit('flyTo', city)"
          >
            <Icon name="lucide:map-pin" class="mr-1 inline-block size-3" />
            {{ city.name }}
          </button>
        </div>
      </div>

      <button
        class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm transition-colors hover:bg-muted"
        @click="emit('reset')"
      >
        <Icon name="lucide:globe" class="mr-1 inline-block size-4" />
        Reset to World View
      </button>
    </div>
  </MapPanel>
</template>

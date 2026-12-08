<script setup lang="ts">
  import type {
    BorderLayerItem,
    BorderSurveillanceLayerListEmits,
    BorderSurveillanceLayerListProps,
  } from '~/types/defense-border';

  defineProps<BorderSurveillanceLayerListProps>();

  const emit = defineEmits<BorderSurveillanceLayerListEmits>();

  const layerItems: BorderLayerItem[] = [
    { key: 'border', label: 'LAC Border', icon: 'lucide:map-pin' },
    { key: 'cameras', label: 'Cameras', icon: 'lucide:camera' },
    { key: 'patrols', label: 'Patrols', icon: 'lucide:truck' },
    { key: 'zones', label: 'Alert Zones', icon: 'lucide:shield-alert' },
  ];
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Layers</h3>
    <div class="space-y-1">
      <button
        v-for="item in layerItems"
        :key="item.key"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          visibleLayers.has(item.key)
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        "
        @click="emit('toggleLayer', item.key)"
      >
        <Icon :name="item.icon" class="size-3.5 shrink-0" />
        <span class="font-medium">{{ item.label }}</span>
        <span
          v-if="item.key === 'cameras'"
          class="ml-auto text-2xs text-muted-foreground"
        >
          {{ cameraCount }}
        </span>
      </button>
    </div>
  </div>
</template>

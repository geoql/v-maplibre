<script setup lang="ts">
  import type {
    OceanLayerTogglesEmits,
    OceanLayerTogglesProps,
  } from '~/types/maritime-ocean';

  defineProps<OceanLayerTogglesProps>();

  const emit = defineEmits<OceanLayerTogglesEmits>();
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Layers</h3>
    <div class="space-y-1">
      <button
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          showSst
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
        "
        @click="emit('update:showSst', !showSst)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :style="{
            background:
              'linear-gradient(to right, rgb(0,50,255), rgb(255,30,0))',
          }"
        ></span>
        <Icon name="lucide:thermometer" class="size-3.5 shrink-0" />
        <span class="font-medium">Sea-Surface Temp</span>
      </button>
      <button
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          showCurrents
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
        "
        @click="emit('update:showCurrents', !showCurrents)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full bg-(--color-current-swatch)"
        ></span>
        <Icon name="lucide:wind" class="size-3.5 shrink-0" />
        <span class="font-medium">Surface Currents</span>
      </button>
    </div>
  </div>
</template>

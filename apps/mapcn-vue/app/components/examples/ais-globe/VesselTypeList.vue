<script setup lang="ts">
  import type {
    AisGlobeVesselTypeListEmits,
    AisGlobeVesselTypeListProps,
    VesselTypeConfig,
  } from '~/types/maritime-ais';

  defineProps<AisGlobeVesselTypeListProps>();

  const emit = defineEmits<AisGlobeVesselTypeListEmits>();

  const vesselTypeConfig: VesselTypeConfig[] = [
    {
      type: 'cargo',
      label: 'Cargo',
      icon: 'lucide:container',
      color: 'rgb(0, 180, 255)',
    },
    {
      type: 'tanker',
      label: 'Tanker',
      icon: 'lucide:drill',
      color: 'rgb(255, 140, 0)',
    },
    {
      type: 'fishing',
      label: 'Fishing',
      icon: 'lucide:fish',
      color: 'rgb(50, 220, 100)',
    },
    {
      type: 'naval',
      label: 'Naval',
      icon: 'lucide:anchor',
      color: 'rgb(180, 40, 255)',
    },
    {
      type: 'passenger',
      label: 'Passenger',
      icon: 'lucide:ship',
      color: 'rgb(0, 210, 210)',
    },
  ];

  // Stable per-item style objects so the v-for does not allocate on re-render
  const vesselTypeItems = vesselTypeConfig.map((cfg) => ({
    ...cfg,
    dotStyle: { backgroundColor: cfg.color },
  }));
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Vessel Types</h3>
    <div class="space-y-1">
      <button
        v-for="cfg in vesselTypeItems"
        :key="cfg.type"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          activeVesselTypes.has(cfg.type)
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
        "
        @click="emit('toggleVesselType', cfg.type)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :style="cfg.dotStyle"
        ></span>
        <Icon :name="cfg.icon" class="size-3.5 shrink-0" />
        <span class="font-medium">{{ cfg.label }}</span>
      </button>
    </div>
  </div>
</template>

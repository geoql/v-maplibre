<script setup lang="ts">
  import type {
    MaritimeShipTypeConfig,
    MaritimeShipTypeListEmits,
    MaritimeShipTypeListProps,
  } from '~/types/defense-maritime';

  defineProps<MaritimeShipTypeListProps>();

  const emit = defineEmits<MaritimeShipTypeListEmits>();

  const shipTypeConfig: MaritimeShipTypeConfig[] = [
    {
      type: 'naval',
      label: 'Naval',
      icon: 'lucide:anchor',
      color: 'rgb(0, 100, 255)',
    },
    {
      type: 'merchant',
      label: 'Merchant',
      icon: 'lucide:ship',
      color: 'rgb(0, 200, 150)',
    },
    {
      type: 'fishing',
      label: 'Fishing',
      icon: 'lucide:fish',
      color: 'rgb(200, 200, 0)',
    },
    {
      type: 'suspicious',
      label: 'Suspicious',
      icon: 'lucide:alert-triangle',
      color: 'rgb(255, 50, 50)',
    },
  ];

  // Stable per-item style objects so the v-for does not allocate on re-render
  const shipTypeItems = shipTypeConfig.map((cfg) => ({
    ...cfg,
    dotStyle: { backgroundColor: cfg.color },
  }));
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Ship Types</h3>
    <div class="space-y-1">
      <button
        v-for="cfg in shipTypeItems"
        :key="cfg.type"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          activeShipTypes.has(cfg.type)
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
        "
        @click="emit('toggleShipType', cfg.type)"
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

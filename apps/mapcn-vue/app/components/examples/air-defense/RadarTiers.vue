<script setup lang="ts">
  import type {
    RadarTier,
    AirDefenseRadarTiersEmits,
    AirDefenseRadarTiersProps,
  } from '~/types/defense-air-defense';

  defineProps<AirDefenseRadarTiersProps>();

  const emit = defineEmits<AirDefenseRadarTiersEmits>();

  function getTierColorClass(tier: RadarTier): string {
    const colors: Record<RadarTier, string> = {
      shorad: 'bg-cyan-500',
      mrsam: 'bg-emerald-500',
      lrsam: 'bg-orange-500',
    };
    return colors[tier];
  }
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Radar Tiers</h3>
    <div class="space-y-1">
      <button
        v-for="config in tierConfigs"
        :key="config.tier"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          activeTiers.has(config.tier)
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        "
        @click="emit('toggleTier', config.tier)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :class="getTierColorClass(config.tier)"
        ></span>
        <Icon :name="config.icon" class="size-3.5" />
        <span class="font-mono font-bold">{{ config.label }}</span>
        <span class="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-2xs">
          {{ config.range }} km
        </span>
      </button>
    </div>
  </div>
</template>

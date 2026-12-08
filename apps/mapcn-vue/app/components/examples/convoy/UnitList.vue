<script setup lang="ts">
  import type {
    CargoType,
    ConvoyUnitListEmits,
    ConvoyUnitListProps,
  } from '~/types/defense-convoy';

  const props = defineProps<ConvoyUnitListProps>();

  const emit = defineEmits<ConvoyUnitListEmits>();

  const CARGO_ICONS: Record<CargoType, string> = {
    ammo: 'lucide:package',
    fuel: 'lucide:fuel',
    medical: 'lucide:heart-pulse',
  };

  function getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'en-route':
        return 'bg-emerald-500/15 text-emerald-400';
      case 'arrived':
        return 'bg-blue-500/15 text-blue-400';
      case 'delayed':
        return 'bg-orange-500/15 text-orange-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  }

  // Stable per-convoy style objects so the v-for does not allocate on re-render
  const convoyRows = computed(() =>
    props.convoys.map((convoy) => ({
      ...convoy,
      dotStyle: { backgroundColor: `rgb(${convoy.color.join(',')})` },
    })),
  );
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Convoys</h3>
    <div class="space-y-1">
      <button
        v-for="convoy in convoyRows"
        :key="convoy.id"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          selectedConvoyId === convoy.id
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        "
        @click="emit('selectConvoy', convoy.id)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :style="convoy.dotStyle"
        ></span>
        <Icon :name="CARGO_ICONS[convoy.cargoType]" class="size-3.5 shrink-0" />
        <span class="font-mono font-bold">{{ convoy.callsign }}</span>
        <span
          class="ml-auto rounded-full px-1.5 py-0.5 text-2xs uppercase"
          :class="getStatusBadgeClass(convoy.status)"
        >
          {{ convoy.status }}
        </span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type {
    DroneC2UnitsListEmits,
    DroneC2UnitsListProps,
  } from '~/types/defense-drone-c2';

  const props = defineProps<DroneC2UnitsListProps>();

  const emit = defineEmits<DroneC2UnitsListEmits>();

  function getStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return 'bg-emerald-500';
      case 'idle':
        return 'bg-yellow-500';
      case 'rtb':
        return 'bg-orange-500';
      case 'alert':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  }

  // Stable per-unit style objects so the v-for does not allocate on re-render
  const unitRows = computed(() =>
    props.units.map((unit) => ({
      ...unit,
      dotStyle: { backgroundColor: `rgb(${unit.color.join(',')})` },
    })),
  );
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Units</h3>
    <div class="space-y-1">
      <button
        v-for="unit in unitRows"
        :key="unit.id"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          selectedUnitId === unit.id
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        "
        @click="emit('selectUnit', unit.id)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :class="getStatusColor(unit.status)"
        ></span>
        <span class="size-2 shrink-0 rounded-sm" :style="unit.dotStyle"></span>
        <span class="font-mono font-bold">{{ unit.callsign }}</span>
        <span
          class="ml-auto rounded-full bg-muted px-1.5 py-0.5 text-2xs uppercase"
        >
          {{ unit.type }}
        </span>
      </button>
    </div>
  </div>
</template>

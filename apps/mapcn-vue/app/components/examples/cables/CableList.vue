<script setup lang="ts">
  import type {
    CablesCableListEmits,
    CablesCableListProps,
  } from '~/types/maritime-cables';

  const props = defineProps<CablesCableListProps>();

  const emit = defineEmits<CablesCableListEmits>();

  function riskLabel(score: number): string {
    if (score >= 70) return 'HIGH';
    if (score >= 40) return 'MED';
    return 'LOW';
  }

  // Stable per-cable style objects so the v-for does not allocate on re-render
  const cableRows = computed(() =>
    props.cables.map((cable) => ({
      ...cable,
      dotStyle: {
        backgroundColor: `rgb(${cable.color[0]}, ${cable.color[1]}, ${cable.color[2]})`,
      },
    })),
  );
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Cables</h3>
    <div class="space-y-1">
      <button
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          selectedCableId === null
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
        "
        @click="emit('selectCable', null)"
      >
        <span class="size-2.5 shrink-0 rounded-full bg-primary"></span>
        <span class="font-medium">All Cables</span>
      </button>
      <button
        v-for="cable in cableRows"
        :key="cable.id"
        class="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-colors"
        :class="
          selectedCableId === cable.id
            ? 'bg-primary/15 text-foreground'
            : 'text-muted-foreground/50 hover:bg-accent hover:text-foreground'
        "
        @click="emit('selectCable', cable.id)"
      >
        <span
          class="size-2.5 shrink-0 rounded-full"
          :style="cable.dotStyle"
        ></span>
        <span class="flex-1 truncate text-left font-medium">
          {{ cable.name }}
        </span>
        <span
          class="shrink-0 rounded px-1 py-0.5 text-3xs font-bold uppercase tracking-wide"
          :class="
            riskLabel(cable.riskScore) === 'HIGH'
              ? 'bg-destructive/20 text-destructive'
              : riskLabel(cable.riskScore) === 'MED'
                ? 'bg-warning/20 text-warning'
                : 'bg-success/20 text-success'
          "
        >
          {{ riskLabel(cable.riskScore) }}
        </span>
      </button>
    </div>
  </div>
</template>

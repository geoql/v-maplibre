<script setup lang="ts">
  import type {
    SensorNetworkTypeListEmits,
    SensorNetworkTypeListProps,
    SensorType,
  } from '~/types/defense-sensor';

  const props = defineProps<SensorNetworkTypeListProps>();

  const emit = defineEmits<SensorNetworkTypeListEmits>();

  function rgbaToHex(c: [number, number, number, number]): string {
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  }

  function getSensorTypeClass(type: SensorType): string {
    return props.activeSensorTypes.has(type) ? '' : 'opacity-40';
  }

  // Stable per-sensor style objects so the v-for does not allocate on re-render
  const sensorTypeRows = computed(() =>
    props.sensorTypes.map((st) => ({
      ...st,
      dotStyle: { backgroundColor: rgbaToHex(st.color) },
    })),
  );
</script>

<template>
  <div class="rounded-lg border border-border bg-card p-3">
    <h3 class="mb-3 text-sm font-semibold">Sensor Types</h3>
    <div class="space-y-2">
      <button
        v-for="st in sensorTypeRows"
        :key="st.type"
        class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
        :class="getSensorTypeClass(st.type)"
        @click="emit('toggleType', st.type)"
      >
        <span class="size-2.5 rounded-full" :style="st.dotStyle" />
        <Icon :name="st.icon" class="size-4" />
        <span class="flex-1 text-left">{{ st.label }}</span>
        <Icon
          :name="
            activeSensorTypes.has(st.type) ? 'lucide:eye' : 'lucide:eye-off'
          "
          class="size-3.5 text-muted-foreground"
        />
      </button>
    </div>
  </div>
</template>

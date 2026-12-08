<script setup lang="ts">
  import type { ClimateDetailEmits, ClimateDetailProps } from '~/types/climate';
  import { KOPPEN_CLASSES, formatPct } from '~/composables/use-koppen-classes';

  const props = defineProps<ClimateDetailProps>();
  const emit = defineEmits<ClimateDetailEmits>();

  const runnerNames = computed(() =>
    props.detailContext.runnersUp.map((e) => e.name).join(', '),
  );

  function handleShuffle(): void {
    emit('shuffleOne', props.detailKlass);
  }
</script>

<template>
  <div class="flex items-center gap-2.5 py-1.5">
    <span
      class="size-7 rounded shrink-0 border border-border/30"
      :style="{ background: KOPPEN_CLASSES[detailKlass]?.color }"
    />
    <div class="text-sm">
      <div class="font-mono font-bold tracking-tight">
        {{ KOPPEN_CLASSES[detailKlass]?.symbol }}
      </div>
      <div class="text-muted-foreground text-xs">
        {{ KOPPEN_CLASSES[detailKlass]?.name }}
      </div>
    </div>
  </div>
  <div class="text-xs text-muted-foreground mt-2 mb-2">
    <span class="tabular-nums">{{ formatPct(detailContext.fraction) }}%</span>
    of {{ countryName }}
  </div>
  <div
    class="flex items-center gap-2.5 text-sm px-2.5 py-2 bg-muted/50 rounded-md"
  >
    <button
      type="button"
      class="flex items-center justify-center size-8 rounded-md border border-border bg-background hover:bg-muted cursor-pointer text-lg leading-none shrink-0"
      @click="handleShuffle"
    >
      ↺
    </button>
    <span> Climate of <b>{{ detailContext.exemplar.name }}</b> </span>
  </div>
  <div
    v-if="detailContext.runnersUp.length"
    class="text-xs text-muted-foreground mt-2"
  >
    Also:
    {{ runnerNames }}
  </div>
</template>

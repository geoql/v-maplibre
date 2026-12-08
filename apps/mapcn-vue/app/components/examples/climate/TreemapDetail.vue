<script setup lang="ts">
  import type {
    ClimateTreemapDetailEmits,
    ClimateTreemapDetailProps,
  } from '~/types/climate';
  import { KOPPEN_CLASSES, formatPct } from '~/composables/use-koppen-classes';

  const props = defineProps<ClimateTreemapDetailProps>();
  const emit = defineEmits<ClimateTreemapDetailEmits>();

  const runnerNames = computed(() =>
    props.detailContext.runnersUp.map((e) => e.name).join(', '),
  );
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground bg-transparent border-none cursor-pointer px-1 py-0.5 mb-2"
    @click="emit('closeDetail')"
  >
    <Icon name="lucide:arrow-left" class="size-3" />
    Back to grid
  </button>

  <div class="flex items-center gap-2.5 py-1.5">
    <span
      class="size-7 rounded shrink-0 border border-border/30"
      :style="{ background: KOPPEN_CLASSES[detailView.klass]?.color }"
    />
    <div class="text-sm">
      <div class="font-mono font-bold tracking-tight">
        {{ KOPPEN_CLASSES[detailView.klass]?.symbol }}
      </div>
      <div class="text-muted-foreground text-xs">
        {{ KOPPEN_CLASSES[detailView.klass]?.name }}
      </div>
    </div>
  </div>

  <div class="text-xs text-muted-foreground mt-2 mb-2">
    {{ formatPct(detailContext.fraction) }}% of {{ countryName }}
  </div>

  <div
    class="flex items-center gap-2.5 text-sm px-2.5 py-2 bg-muted/50 rounded-md"
  >
    <button
      type="button"
      class="flex items-center justify-center size-8 rounded-md border border-border bg-background hover:bg-muted cursor-pointer text-lg leading-none shrink-0"
      :aria-label="`Show a new match for ${KOPPEN_CLASSES[detailView.klass]?.symbol}`"
      @click="emit('shuffleOne', detailView.klass)"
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

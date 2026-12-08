<script setup lang="ts">
  import type { KoppenClassId } from '~/types/climate';
  import type { ClimateWidgetEmits, ClimateWidgetProps } from '~/types/climate';
  import { KOPPEN_CLASSES, formatPct } from '~/composables/use-koppen-classes';

  const props = defineProps<ClimateWidgetProps>();

  const emit = defineEmits<ClimateWidgetEmits>();
  const { treemapItems, containerStyle } = useClimateWidget(props);

  function handleCellClick(klass: KoppenClassId): void {
    emit('openDetail', klass);
  }

  function handleBack(): void {
    emit('closeDetail');
  }

  function handleCellEnter(klass: KoppenClassId): void {
    emit('hoverKlass', klass);
  }

  function handleCellLeave(): void {
    emit('hoverKlass', null);
  }

  function handleShuffleDetail(klass: KoppenClassId): void {
    emit('shuffleOne', klass);
  }
</script>

<template>
  <div>
    <!-- Detail view -->
    <template v-if="detailView && detailContext">
      <ExamplesClimateTreemapDetail
        :detail-view="detailView"
        :detail-context="detailContext"
        :country-name="countryName"
        @close-detail="handleBack"
        @shuffle-one="handleShuffleDetail"
      />
    </template>

    <!-- Treemap grid -->
    <template v-else>
      <div
        v-if="!treemapCells.length"
        class="py-3.5 text-xs text-muted-foreground text-center"
      >
        No climate data.
      </div>
      <div v-else class="relative" :style="containerStyle">
        <button
          v-for="cell in treemapItems"
          :key="cell.klass"
          type="button"
          class="absolute flex flex-col justify-between gap-0.5 overflow-hidden p-1 rounded-sm border border-black/10 cursor-pointer transition-transform hover:z-10 hover:shadow-inset-ring leading-tight"
          :class="cell.cellClass"
          :style="cell.cellStyle"
          :title="cell.title"
          @click="handleCellClick(cell.klass)"
          @mouseenter="handleCellEnter(cell.klass)"
          @mouseleave="handleCellLeave"
        >
          <span
            class="block w-full truncate font-mono font-bold leading-none"
            :class="cell.tiny ? 'text-center text-3xs' : 'text-note'"
          >
            {{ KOPPEN_CLASSES[cell.klass]?.symbol }}
          </span>
          <span
            v-if="!cell.tiny"
            class="block w-full truncate text-right text-caption font-medium tabular-nums opacity-85"
          >
            {{ formatPct(cell.fraction) }}%
          </span>
        </button>
      </div>
    </template>
  </div>
</template>

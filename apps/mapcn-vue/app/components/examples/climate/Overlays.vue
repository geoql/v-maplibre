<script setup lang="ts">
  import type {
    ClimateOverlaysEmits,
    ClimateOverlaysProps,
  } from '~/types/climate';

  defineProps<ClimateOverlaysProps>();
  const emit = defineEmits<ClimateOverlaysEmits>();
</script>

<template>
  <ExamplesClimateFooterCredit @open-methodology="emit('openMethodology')" />

  <ExamplesClimateMethodologyPopover
    v-if="!isSmallScreen"
    :open="methodologyOpen"
    @close="emit('closeMethodology')"
  />

  <ExamplesClimateBottomSheet
    :open="sheetOpen"
    :country-name="countryName"
    :detail-klass="detailKlass"
    :detail-context="detailContext"
    :html="html"
    @close="emit('closeSheet')"
    @shuffle-one="emit('shuffleOne', $event)"
  />
</template>

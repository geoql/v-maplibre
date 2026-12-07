<script setup lang="ts">
  import type {
    ClimateSidePanelEmits,
    ClimateSidePanelProps,
  } from '~/types/climate';

  defineProps<ClimateSidePanelProps>();
  const emit = defineEmits<ClimateSidePanelEmits>();
  const opacityModel = defineModel<number[]>('opacityModel', {
    required: true,
  });
</script>

<template>
  <MapPanel title="Climate Equivalents" panel-width="w-80">
    <div class="flex flex-col gap-4">
      <ExamplesClimateTopBar
        :country-options="countryOptions"
        :selected-iso="selectedIso"
        :has-selection="hasSelection"
        @select-country="emit('selectCountry', $event)"
        @random-country="emit('randomCountry')"
        @shuffle-all="emit('shuffleAll')"
        @clear-selection="emit('clearSelection')"
      />

      <div>
        <div
          class="mb-1.5 flex items-center justify-between font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >
          <span>Layer opacity</span>
          <span class="tabular-nums text-foreground">{{ opacityPct }}%</span>
        </div>
        <Slider
          v-model="opacityModel"
          :min="10"
          :max="100"
          :step="1"
          aria-label="Climate layer opacity"
        />
      </div>

      <template v-if="selectedCountryName !== null">
        <div class="border-t border-border" />
        <div
          class="font-mono text-caption uppercase tracking-caps text-muted-foreground"
        >
          Breakdown ·
          <span class="text-foreground">{{ selectedCountryName }}</span>
        </div>
        <ExamplesClimateWidget
          :country-name="selectedCountryName"
          :treemap-cells="treemapCells"
          :detail-view="detailView"
          :detail-context="detailContext"
          :container-w="treemapContainerW"
          :container-h="treemapContainerH"
          @open-detail="emit('openDetail', $event)"
          @close-detail="emit('closeDetail')"
          @shuffle-one="emit('shuffleOne', $event)"
        />
      </template>
      <p v-else class="text-xs leading-relaxed text-muted-foreground">
        Pick a country to split it into Köppen-Geiger climate zones, each
        labeled with the country that shares that climate.
      </p>
    </div>
  </MapPanel>
</template>

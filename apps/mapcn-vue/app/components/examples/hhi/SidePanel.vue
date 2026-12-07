<script setup lang="ts">
  import { Slider } from '#shell/components/ui/slider';
  import type { HhiSidePanelProps } from '~/types/hhi';

  defineProps<HhiSidePanelProps>();

  const selectedGroup = defineModel<string>('selectedGroup', {
    required: true,
  });
  const selectedLevel = defineModel<string>('selectedLevel', {
    required: true,
  });
  const selectedHhi = defineModel<string>('selectedHhi', { required: true });
  const selectedYear = defineModel<number[]>('selectedYear', {
    required: true,
  });
</script>

<template>
  <MapPanel title="HHI">
    <h3 class="mb-3 text-sm font-semibold">Market Concentration (HHI)</h3>

    <ExamplesHhiSelectField
      v-model="selectedGroup"
      label="Group"
      :options="hhiConfig.groupVars"
    />

    <ExamplesHhiSelectField
      v-model="selectedLevel"
      label="Level"
      :options="currentLevels"
    />

    <ExamplesHhiSelectField
      v-model="selectedHhi"
      label="HHI Dimension"
      :options="currentHhiVars"
    />

    <!-- Year slider -->
    <div class="mb-3">
      <label class="mb-1.5 block text-xs font-medium"
        >Year: {{ selectedYear[0] }}</label
      >
      <Slider
        v-model="selectedYear"
        :min="hhiConfig.years[0]"
        :max="hhiConfig.years[hhiConfig.years.length - 1]"
        :step="1"
      />
    </div>

    <!-- Current column display -->
    <div class="border-t pt-3 text-xs text-muted-foreground">
      Showing: {{ columnName }}
    </div>
  </MapPanel>
</template>

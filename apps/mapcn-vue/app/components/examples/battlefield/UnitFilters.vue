<script setup lang="ts">
  import type {
    BattlefieldUnitFiltersEmits,
    BattlefieldUnitFiltersProps,
    MilitaryUnitType,
  } from '~/types/defense-terrain';

  defineProps<BattlefieldUnitFiltersProps>();

  const emit = defineEmits<BattlefieldUnitFiltersEmits>();

  const unitTypeLabels: Record<MilitaryUnitType, string> = {
    infantry: 'Infantry',
    armor: 'Armor',
    patrol: 'Patrol',
    recon: 'Recon',
  };

  const unitTypeIcons: Record<MilitaryUnitType, string> = {
    infantry: 'lucide:footprints',
    armor: 'lucide:shield',
    patrol: 'lucide:scan-eye',
    recon: 'lucide:radar',
  };
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Unit Filters</h3>
    <div class="space-y-1">
      <button
        v-for="unitType in [
          'infantry',
          'armor',
          'patrol',
          'recon',
        ] as MilitaryUnitType[]"
        :key="unitType"
        class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors hover:bg-accent"
        :class="
          activeUnitTypes.has(unitType)
            ? 'text-foreground'
            : 'text-muted-foreground opacity-50'
        "
        @click="emit('toggleUnit', unitType)"
      >
        <Icon :name="unitTypeIcons[unitType]" class="size-3.5" />
        <span class="font-medium">{{ unitTypeLabels[unitType] }}</span>
        <div
          class="ml-auto size-3 rounded-sm border"
          :class="
            activeUnitTypes.has(unitType)
              ? 'border-primary bg-primary'
              : 'border-border'
          "
        ></div>
      </button>
    </div>
  </div>
</template>

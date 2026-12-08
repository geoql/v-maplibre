<script setup lang="ts">
  import type {
    ArtilleryControlPanelProps,
    ArtilleryControlPanelEmits,
  } from '~/types/defense-artillery';
  import { Slider } from '#shell/components/ui/slider';

  const props = defineProps<ArtilleryControlPanelProps>();

  const emit = defineEmits<ArtilleryControlPanelEmits>();

  const selectedPos = computed(
    () =>
      props.positions.find((p) => p.id === props.selectedPositionId) ?? null,
  );

  const activeConfig = computed(
    () =>
      props.weaponConfigs.find((c) => c.type === props.activeWeaponType) ??
      props.weaponConfigs[0]!,
  );

  const bearingValue = computed({
    get: () => [selectedPos.value?.bearing ?? 0],
    set: (val: number[]) => emit('updateBearing', val[0] ?? 0),
  });
</script>

<template>
  <div class="space-y-4 p-4">
    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Weapon Type</h3>
      <div class="flex gap-1">
        <button
          v-for="config in weaponConfigs"
          :key="config.type"
          class="flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors"
          :class="
            activeWeaponType === config.type
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent'
          "
          @click="emit('setWeaponType', config.type)"
        >
          <Icon :name="config.icon" class="size-3.5" />
          {{ config.label }}
        </button>
      </div>
      <p class="text-2xs text-muted-foreground">
        Range: {{ (activeConfig.minRange / 1000).toFixed(1) }}–{{
          (activeConfig.maxRange / 1000).toFixed(0)
        }}
        km
      </p>
    </div>

    <ExamplesArtilleryPositionList
      :positions="positions"
      :selected-position-id="selectedPositionId"
      @select-position="emit('selectPosition', $event)"
      @remove-position="emit('removePosition', $event)"
    />

    <div v-if="selectedPos" class="space-y-2">
      <h3 class="text-sm font-semibold">Bearing: {{ selectedPos.bearing }}°</h3>
      <Slider v-model="bearingValue" :min="0" :max="360" :step="1" />
    </div>

    <div class="flex gap-2">
      <button
        v-if="positions.length > 0"
        class="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-destructive/20"
        @click="emit('clearAll')"
      >
        <Icon name="lucide:trash-2" class="size-3.5" />
        Clear All
      </button>
    </div>

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        Click on the map to place artillery positions (max 6). Select a position
        to adjust its bearing.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type {
    ProximityLocationListEmits,
    ProximityLocationListProps,
  } from '~/types/proximity';

  defineProps<ProximityLocationListProps>();
  const emit = defineEmits<ProximityLocationListEmits>();
  const showAll = defineModel<boolean>('showAll', { required: true });
</script>

<template>
  <div>
    <div class="mb-3 flex items-center justify-between">
      <h3 class="text-sm font-semibold">Connections</h3>
      <label class="flex items-center gap-2 text-xs">
        <input
          v-model="showAll"
          type="checkbox"
          class="rounded-sm border-border"
        />
        Show all
      </label>
    </div>

    <div class="space-y-1">
      <button
        v-for="loc in locationMarkers"
        :key="loc.id"
        class="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors"
        :class="rowClass(loc.id)"
        @click="emit('toggle', loc.id)"
      >
        <div
          class="flex size-5 items-center justify-center rounded-full"
          :style="loc.iconStyle"
        >
          <Icon :name="loc.icon" class="size-2.5 text-white" />
        </div>
        <span>{{ loc.name }}</span>
      </button>
    </div>
  </div>
</template>

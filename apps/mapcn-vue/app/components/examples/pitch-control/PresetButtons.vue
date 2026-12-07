<script setup lang="ts">
  import type { PitchControlPresetButtonsEmits } from '~/types/pitch-control';

  const emit = defineEmits<PitchControlPresetButtonsEmits>();
</script>

<template>
  <!-- Preset buttons -->
  <div class="mb-4 flex gap-2">
    <button
      class="flex-1 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-muted"
      @click="emit('reset')"
    >
      <Icon name="lucide:compass" class="mr-1 inline-block size-4" />
      Top View
    </button>
    <button
      class="flex-1 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-muted"
      @click="emit('view3d')"
    >
      <Icon name="lucide:box" class="mr-1 inline-block size-4" />
      3D View
    </button>
    <button
      class="flex-1 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-muted"
      @click="emit('birdsEye')"
    >
      <Icon name="lucide:eye" class="mr-1 inline-block size-4" />
      Bird's Eye
    </button>
  </div>
</template>

<script setup lang="ts">
  import type {
    DroneControlPanelEmits,
    DroneControlPanelProps,
  } from '~/types/drone';

  defineProps<DroneControlPanelProps>();

  const emit = defineEmits<DroneControlPanelEmits>();

  const fileInputRef = ref<HTMLInputElement | null>(null);

  function handleFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      emit('uploadFile', file);
      input.value = '';
    }
  }

  function triggerUpload(): void {
    fileInputRef.value?.click();
  }
</script>

<template>
  <div class="space-y-4 p-4">
    <!-- Upload -->
    <div class="space-y-2">
      <h3 class="text-sm font-semibold">Flight Path</h3>
      <button
        class="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border bg-muted/50 px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        @click="triggerUpload"
      >
        <Icon name="lucide:upload" class="size-4" />
        <span>Upload GeoJSON</span>
      </button>
      <input
        ref="fileInputRef"
        type="file"
        accept=".geojson,.json"
        class="hidden"
        @change="handleFileChange"
      />
      <p class="text-xs text-muted-foreground">
        LineString GeoJSON with flight coordinates
      </p>
    </div>

    <ExamplesDronePlayback
      :has-flight-path="hasFlightPath"
      :progress="progress"
      :is-playing="isPlaying"
      :speed="speed"
      @reset="emit('reset')"
      @play="emit('play')"
      @pause="emit('pause')"
      @set-speed="emit('setSpeed', $event)"
    />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Sample path:</strong> Manhattan scenic flight is loaded by
        default. Upload your own GeoJSON LineString for a custom route.
      </p>
    </div>
  </div>
</template>

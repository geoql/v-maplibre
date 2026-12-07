<script setup lang="ts">
  import type {
    Sentinel2PanelEmits,
    Sentinel2PanelProps,
  } from '~/types/sentinel2';
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '#shell/components/ui/select';

  const props = defineProps<Sentinel2PanelProps>();

  const emit = defineEmits<Sentinel2PanelEmits>();

  function getPresetLabel(id: string) {
    return props.presets.find((p) => p.id === id)?.title ?? id;
  }

  function getSceneLabel(idx: number) {
    return props.scenes[idx]?.title ?? '';
  }
</script>

<template>
  <MapPanel title="Sentinel-2" panel-width="w-72">
    <p class="mb-4 text-xs text-muted-foreground">
      Each band (B02, B03, B04, B8A, B08, B12) is fetched as a separate
      Cloud-Optimized GeoTIFF and composited on the GPU.
    </p>

    <div class="mb-4">
      <label
        class="mb-1.5 block font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >Scene</label
      >
      <Select
        :model-value="props.sceneId"
        @update:model-value="emit('update:sceneId', $event)"
      >
        <SelectTrigger class="w-full">
          <SelectValue :placeholder="getSceneLabel(props.sceneId)" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="(scene, idx) in props.scenes"
            :key="scene.baseUrl"
            :value="idx"
          >
            {{ scene.title }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div>
      <label
        class="mb-1.5 block font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >Composite</label
      >
      <Select
        :model-value="props.presetId"
        @update:model-value="emit('update:presetId', $event)"
      >
        <SelectTrigger class="w-full">
          <SelectValue :placeholder="getPresetLabel(props.presetId)" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="p in props.presets" :key="p.id" :value="p.id">
            {{ p.title }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  </MapPanel>
</template>

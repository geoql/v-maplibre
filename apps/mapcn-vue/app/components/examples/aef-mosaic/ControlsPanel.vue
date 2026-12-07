<script setup lang="ts">
  import { Label } from '#shell/components/ui/label';
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '#shell/components/ui/select';
  import { Slider } from '#shell/components/ui/slider';
  import type { AefControlsPanelProps } from '~/types/zarr';

  defineProps<AefControlsPanelProps>();

  const locationId = defineModel<string>('locationId', { required: true });
  const yearSliderModel = defineModel<number[]>('yearSliderModel', {
    required: true,
  });
</script>

<template>
  <p class="mb-4 text-xs text-muted-foreground">
    <span v-if="loading">Opening Zarr store…</span>
    <span v-else-if="error" class="text-warning">{{ error }}</span>
    <span v-else>
      Loaded
      <span class="font-mono">{{ numBands }}</span>
      embedding bands across
      <span class="font-mono">{{ numYears }}</span>
      annual snapshots. Zoom &ge; {{ minZoom }} to render tiles.
    </span>
  </p>

  <div class="mb-4 space-y-1.5">
    <Label
      for="aef-location"
      class="font-mono text-2xs uppercase tracking-caps text-muted-foreground"
      >Location</Label
    >
    <Select v-model="locationId">
      <SelectTrigger id="aef-location" class="w-full">
        <SelectValue :placeholder="currentLocation.label" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem v-for="loc in locations" :key="loc.id" :value="loc.id">{{
          loc.label
        }}</SelectItem>
      </SelectContent>
    </Select>
  </div>

  <div class="space-y-2">
    <div class="flex items-center justify-between">
      <Label
        for="aef-year"
        class="font-mono text-2xs uppercase tracking-caps text-muted-foreground"
        >Year</Label
      >
      <span class="font-mono text-xs tabular-nums text-foreground">
        {{ yearOrigin + year }}
      </span>
    </div>
    <Slider
      id="aef-year"
      v-model="yearSliderModel"
      :min="0"
      :max="numYears - 1"
      :step="1"
      class="w-full"
    />
    <div
      class="flex justify-between font-mono text-2xs tabular-nums text-muted-foreground"
    >
      <span>{{ yearOrigin }}</span>
      <span>{{ yearOrigin + numYears - 1 }}</span>
    </div>
  </div>
</template>

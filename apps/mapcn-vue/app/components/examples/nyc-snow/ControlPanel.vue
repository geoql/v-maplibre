<script setup lang="ts">
  import type {
    NYCBorough,
    NycSnowControlPanelEmits,
    NycSnowControlPanelProps,
  } from '~/types/nyc-snow';
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '#shell/components/ui/select';

  const props = defineProps<NycSnowControlPanelProps>();
  const emit = defineEmits<NycSnowControlPanelEmits>();
  const { boroughEntries, snowfallLabel, getBoroughLabel } =
    useNycSnowControlPanel(props);
</script>

<template>
  <div class="space-y-3">
    <div>
      <h3 class="text-sm font-semibold">NYC Snow Viz</h3>
      <p class="text-xs text-muted-foreground">
        3D snow accumulation on NYC streets
      </p>
    </div>

    <div>
      <label class="mb-1.5 block text-xs font-medium">Borough</label>
      <Select
        :model-value="borough"
        :disabled="loading"
        @update:model-value="emit('update:borough', $event as NYCBorough)"
      >
        <SelectTrigger class="w-full">
          <SelectValue :placeholder="getBoroughLabel(borough)" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="[code, info] in boroughEntries"
            :key="code"
            :value="code"
          >
            {{ info.name }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <ExamplesNycSnowRateSlider
      :rate="snowfallRate"
      :label="snowfallLabel"
      @update:rate="emit('update:snowfallRate', $event)"
    />

    <Separator />

    <div class="grid grid-cols-2 gap-2 text-xs">
      <div>
        <span class="text-muted-foreground">Streets:</span>
        <span class="ml-1 font-mono">
          {{ loading ? '...' : streetCount.toLocaleString() }}
        </span>
      </div>
      <div>
        <span class="text-muted-foreground">24h Total:</span>
        <span class="ml-1 font-mono">{{ totalSnow24h }}"</span>
      </div>
    </div>

    <Separator />

    <div>
      <h4 class="text-xs font-medium">Height = Snow Depth</h4>
      <p class="text-2xs text-muted-foreground">
        Taller bars = more snow accumulated since last plow
      </p>
    </div>

    <div
      v-if="error"
      class="rounded-md border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive"
    >
      {{ error }}
    </div>
  </div>
</template>

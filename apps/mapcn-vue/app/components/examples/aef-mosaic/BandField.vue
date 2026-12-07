<script setup lang="ts">
  import { Label } from '#shell/components/ui/label';
  import {
    NumberField,
    NumberFieldContent,
    NumberFieldDecrement,
    NumberFieldIncrement,
    NumberFieldInput,
  } from '#shell/components/ui/number-field';
  import type { AefBandFieldProps } from '~/types/zarr';

  defineProps<AefBandFieldProps>();
  const model = defineModel<number>({ required: true });
</script>

<template>
  <div
    :class="
      boxed
        ? 'space-y-1.5 rounded-md border border-border bg-muted/40 p-2'
        : 'space-y-1.5'
    "
  >
    <Label
      :for="id"
      class="font-mono text-2xs uppercase tracking-caps text-muted-foreground"
      >{{ label }}</Label
    >
    <NumberField :id="id" v-model="model" :min="min" :max="max" :step="1">
      <NumberFieldContent>
        <NumberFieldDecrement />
        <NumberFieldInput class="tabular-nums" />
        <NumberFieldIncrement />
      </NumberFieldContent>
    </NumberField>
  </div>
</template>

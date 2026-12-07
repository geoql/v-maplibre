<script setup lang="ts">
  import { Label } from '#shell/components/ui/label';
  import {
    NumberField,
    NumberFieldContent,
    NumberFieldDecrement,
    NumberFieldIncrement,
    NumberFieldInput,
  } from '#shell/components/ui/number-field';
  import type { AefRescaleFieldProps } from '~/types/zarr';

  defineProps<AefRescaleFieldProps>();
  const model = defineModel<number>({ required: true });
</script>

<template>
  <div class="space-y-1.5">
    <Label
      :for="id"
      class="font-mono text-2xs uppercase tracking-caps text-muted-foreground"
      >{{ label }}</Label
    >
    <NumberField
      :id="id"
      v-model="model"
      :step="0.1"
      :format-options="{
        minimumFractionDigits: 1,
        maximumFractionDigits: 3,
      }"
    >
      <NumberFieldContent>
        <NumberFieldDecrement />
        <NumberFieldInput class="tabular-nums" />
        <NumberFieldIncrement />
      </NumberFieldContent>
    </NumberField>
  </div>
</template>

<script setup lang="ts">
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '#shell/components/ui/select';
  import type { HhiSelectFieldProps } from '~/types/hhi';

  defineProps<HhiSelectFieldProps>();
  const model = defineModel<string>({ required: true });
</script>

<template>
  <div class="mb-3">
    <label class="mb-1.5 block text-xs font-medium">{{ label }}</label>
    <Select v-model="model">
      <SelectTrigger class="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem
          v-for="option in options"
          :key="option.code"
          :value="option.code"
        >
          {{ option.label }}
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>

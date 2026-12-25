<script setup lang="ts">
  import type { SliderRootProps } from 'reka-ui';
  import type { HTMLAttributes } from 'vue';
  import { reactiveOmit } from '@vueuse/core';
  import {
    SliderRange,
    SliderRoot,
    SliderThumb,
    SliderTrack,
    useForwardProps,
  } from 'reka-ui';
  import { cn } from '#shell/lib/utils';

  const props = defineProps<
    SliderRootProps & { class?: HTMLAttributes['class'] }
  >();
  const emits = defineEmits<{
    'update:modelValue': [payload: number[]];
    valueCommit: [payload: number[]];
  }>();

  const delegatedProps = reactiveOmit(props, 'class');

  const forwarded = useForwardProps(delegatedProps);

  // Reka types the value as optional. Callers of this wrapper get an array.
  function handleUpdate(value: number[] | undefined): void {
    if (value) emits('update:modelValue', value);
  }
</script>

<template>
  <SliderRoot
    v-slot="{ modelValue }"
    data-slot="slider"
    :class="
      cn(
        `
          relative flex w-full touch-none items-center select-none
          data-disabled:opacity-50
          data-[orientation=vertical]:h-full
          data-[orientation=vertical]:min-h-44
          data-[orientation=vertical]:w-auto
          data-[orientation=vertical]:flex-col
        `,
        props.class,
      )
    "
    v-bind="forwarded"
    @update:model-value="handleUpdate"
    @value-commit="emits('valueCommit', $event)"
  >
    <SliderTrack
      data-slot="slider-track"
      class="relative grow overflow-hidden rounded-full bg-muted data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5"
    >
      <SliderRange
        data-slot="slider-range"
        class="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
      />
    </SliderTrack>

    <SliderThumb
      v-for="(_, key) in modelValue"
      :key="key"
      data-slot="slider-thumb"
      class="block size-4 shrink-0 rounded-full border border-primary bg-white shadow-sm ring-ring/50 transition-[color,box-shadow] hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
    />
  </SliderRoot>
</template>

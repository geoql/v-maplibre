<script setup lang="ts">
  import type { ComponentPublicInstance } from 'vue';
  import type {
    ClimateMarkerRefSetter,
    ClimateRegionLabelEmits,
    ClimateRegionLabelProps,
  } from '~/types/climate';

  defineProps<ClimateRegionLabelProps>();
  const emit = defineEmits<ClimateRegionLabelEmits>();

  function wrapMarkerRef(
    setRef: ClimateMarkerRefSetter,
  ): (el: Element | ComponentPublicInstance | null) => void {
    return (el) => {
      if (el instanceof Element) {
        setRef(el);
      }
    };
  }
</script>

<template>
  <div
    :ref="wrapMarkerRef(setRef)"
    class="region-label-marker inline-flex items-center gap-1.5 px-2 py-0.5 pl-1 bg-background/90 border border-border rounded-md text-xs font-medium whitespace-nowrap cursor-pointer select-none backdrop-blur-sm"
    :data-prio="label.prio ? '1' : '0'"
    :data-area="'1'"
    @click="emit('click', $event)"
  >
    <button
      type="button"
      class="region-label__refresh flex items-center justify-center size-6 rounded bg-muted/40 text-foreground text-lg leading-none cursor-pointer p-0 border-none hover:bg-muted"
      :aria-label="`Show a new match for this region`"
      @click="emit('shuffle', $event)"
    >
      ↺
    </button>
    <span class="pointer-events-none text-foreground">
      {{ label.exemplarName }}
    </span>
  </div>
</template>

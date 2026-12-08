<script setup lang="ts">
  import type {
    ClimateBottomSheetEmits,
    ClimateBottomSheetProps,
  } from '~/types/climate';

  defineProps<ClimateBottomSheetProps>();
  const emit = defineEmits<ClimateBottomSheetEmits>();

  function handleClose(): void {
    emit('close');
  }
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div
        v-if="open"
        class="fixed inset-0 z-30 md:hidden"
        @click.self="handleClose"
      >
        <div class="absolute inset-0 bg-black/20" />
        <div
          class="absolute bottom-0 left-0 right-0 max-h-bottom-sheet overflow-y-auto bg-background border-t border-border rounded-t-lg"
        >
          <div class="mx-auto mt-1.5 mb-2.5 h-1 w-9 rounded-full bg-border" />
          <button
            type="button"
            class="absolute top-2 right-2.5 size-7 rounded-md border border-border bg-muted/50 text-foreground cursor-pointer text-sm leading-none flex items-center justify-center hover:bg-muted"
            aria-label="Close"
            @click="handleClose"
          >
            <Icon name="lucide:x" class="size-4" />
          </button>

          <div class="px-4 pb-4">
            <template v-if="detailKlass != null && detailContext">
              <ExamplesClimateDetail
                :detail-klass="detailKlass"
                :detail-context="detailContext"
                :country-name="countryName"
                @shuffle-one="emit('shuffleOne', $event)"
              />
            </template>

            <template v-else-if="html">
              <div v-html="html" class="text-xs leading-relaxed" />
            </template>

            <template v-else>
              <div class="text-xs text-muted-foreground text-center py-4">
                No data available.
              </div>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
  .sheet-enter-active,
  .sheet-leave-active {
    transition: opacity 0.2s ease;
  }
  .sheet-enter-from,
  .sheet-leave-to {
    opacity: 0;
  }
  .sheet-enter-active > :last-child,
  .sheet-leave-active > :last-child {
    transition: transform 0.2s ease-out;
  }
  .sheet-enter-from > :last-child {
    transform: translateY(100%);
  }
  .sheet-leave-to > :last-child {
    transform: translateY(100%);
  }
</style>

<script setup lang="ts">
  /**
   * Map control panel: a side panel on wide screens, a bottom sheet with a
   * drag handle on phones. With `peek`, the closed sheet is a one-row bar so
   * the map keeps most of the screen.
   *
   * Place it in the element that holds the map (`relative`, with a height),
   * as a sibling of the map.
   *
   * On phones the bar and the sheet are in the normal flow, under the map:
   * the element that holds them becomes a column and the map takes the
   * height that is left. So the sheet never covers the map or its controls.
   *
   * On wide screens the panel stays open and has no close button, unless it
   * can be closed there: `default-open` is `false`, or `v-model:open` is used.
   */
  import { computed, nextTick, ref, toRef, useId, watch } from 'vue';
  import { useMapPanel } from '@geoql/v-maplibre';

  interface Props {
    title?: string;
    defaultOpen?: boolean;
    peek?: boolean;
    breakpoint?: number;
    side?: 'left' | 'right';
    panelClass?: string;
    openLabel?: string;
    closeLabel?: string;
  }

  const props = withDefaults(defineProps<Props>(), {
    title: '',
    defaultOpen: true,
    peek: false,
    breakpoint: 768,
    side: 'left',
    panelClass: 'w-72',
    openLabel: 'Open panel',
    closeLabel: 'Close panel',
  });

  const open = defineModel<boolean | undefined>('open', { default: undefined });

  const panel = useMapPanel({
    defaultOpen: toRef(props, 'defaultOpen'),
    peek: toRef(props, 'peek'),
    breakpoint: () => props.breakpoint,
    open,
  });
  const { isMobile, state, handleListeners } = panel;

  // A panel that the user can open, the user can close. Phones always can.
  // Wide screens can when the panel does not just stay open.
  const canClose = computed(
    () => isMobile.value || !props.defaultOpen || open.value !== undefined,
  );

  const panelId = `map-panel-${useId()}`;
  const sheetRef = ref<HTMLElement | null>(null);
  const openerRef = ref<HTMLElement | null>(null);

  const toggleClass = computed(() =>
    isMobile.value
      ? 'right-3 top-32'
      : props.side === 'right'
        ? 'right-4 top-4'
        : 'left-4 top-4',
  );

  // A change of layout (a resize across the breakpoint, or the first read of
  // the viewport after hydration) also changes the state. That is not the
  // user's action, so it must not move focus.
  let layoutChanged = false;
  watch(
    isMobile,
    () => {
      layoutChanged = true;
      void nextTick(() => {
        layoutChanged = false;
      });
    },
    { flush: 'sync' },
  );

  // Move focus into the panel when it opens and back to the opener when it
  // closes, so keyboard and screen-reader users follow it.
  watch(state, async (next, previous) => {
    if (layoutChanged) return;
    await nextTick();
    if (next === 'open') sheetRef.value?.focus();
    else if (previous === 'open') openerRef.value?.focus();
  });

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') panel.close();
  }
</script>

<template>
  <button
    v-if="state === 'closed'"
    ref="openerRef"
    type="button"
    :class="[
      'absolute z-30 flex size-10 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring',
      toggleClass,
    ]"
    :aria-expanded="false"
    :aria-controls="panelId"
    @click="panel.open"
  >
    <svg class="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2 4h7M2 8h2M7 8h7M2 12h9"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
      />
      <circle cx="10.5" cy="4" r="1.5" stroke="currentColor" />
      <circle cx="5.5" cy="8" r="1.5" stroke="currentColor" />
      <circle cx="12.5" cy="12" r="1.5" stroke="currentColor" />
    </svg>
    <span class="sr-only">{{ openLabel }}</span>
  </button>

  <button
    v-if="state === 'peek'"
    ref="openerRef"
    type="button"
    data-map-panel-flow
    class="flex shrink-0 min-h-[calc(2.875rem+env(safe-area-inset-bottom,0px))] w-full touch-none flex-col gap-1 rounded-t-md border-t border-border bg-background px-4 pt-1.5 pb-[calc(0.625rem+env(safe-area-inset-bottom,0px))] text-left focus-visible:outline-2 focus-visible:outline-ring"
    :aria-expanded="false"
    :aria-controls="panelId"
    v-bind="handleListeners"
  >
    <span
      class="mx-auto h-1 w-10 rounded-full bg-border"
      aria-hidden="true"
    ></span>
    <span class="flex min-w-0 items-baseline gap-3">
      <span
        v-if="title"
        class="shrink-0 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
      >
        {{ title }}
      </span>
      <span class="min-w-0 flex-1 truncate text-sm text-foreground">
        <slot name="peek"></slot>
      </span>
    </span>
  </button>

  <!-- The sheet is in the page flow: an animation would resize the map on
    each frame, so only the side panel has one. -->
  <Transition
    :css="!isMobile"
    enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
    leave-active-class="transition duration-150 ease-in motion-reduce:transition-none"
    enter-from-class="opacity-0 -translate-x-2"
    leave-to-class="opacity-0 -translate-x-2"
  >
    <section
      v-if="state === 'open'"
      :id="panelId"
      ref="sheetRef"
      tabindex="-1"
      :aria-label="title || undefined"
      :data-map-panel-flow="isMobile ? '' : undefined"
      :class="
        isMobile
          ? 'max-h-[70%] shrink-0 overflow-y-auto rounded-t-md border-t border-border bg-background pb-[env(safe-area-inset-bottom)] text-foreground outline-none'
          : [
              'absolute top-4 z-30 max-h-[calc(100%-2rem)] overflow-y-auto rounded-md border border-border bg-background p-4 text-foreground outline-none',
              side === 'right' ? 'right-4' : 'left-4',
              panelClass,
            ]
      "
      @keydown="onKeydown"
    >
      <template v-if="isMobile">
        <button
          type="button"
          class="flex w-full cursor-grab touch-none justify-center py-2 focus-visible:outline-2 focus-visible:outline-ring"
          :aria-expanded="true"
          :aria-controls="panelId"
          v-bind="handleListeners"
        >
          <span
            class="h-1 w-10 rounded-full bg-border"
            aria-hidden="true"
          ></span>
          <span class="sr-only">{{ closeLabel }}</span>
        </button>
        <div
          class="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-4 py-2"
        >
          <slot name="header">
            <h3
              class="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              {{ title }}
            </h3>
          </slot>
          <button
            type="button"
            class="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            @click="panel.close"
          >
            <svg
              class="size-4"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
            <span class="sr-only">{{ closeLabel }}</span>
          </button>
        </div>
        <div class="px-4 pt-3 pb-4">
          <slot></slot>
        </div>
      </template>
      <template v-else>
        <div
          v-if="title || $slots.header || canClose"
          class="mb-3 flex items-center justify-between gap-2"
        >
          <slot name="header">
            <h3
              v-if="title"
              class="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              {{ title }}
            </h3>
          </slot>
          <button
            v-if="canClose"
            type="button"
            class="ml-auto flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            @click="panel.close"
          >
            <svg
              class="size-4"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
            <span class="sr-only">{{ closeLabel }}</span>
          </button>
        </div>
        <slot></slot>
      </template>
    </section>
  </Transition>
</template>

<style>
  /*
   * Phones: the peek bar and the sheet are in the normal flow, under the map,
   * so they never cover the map or its controls. The element that holds the
   * map and the panel becomes a column, and the map takes the height that is
   * left. `:where()` keeps the specificity at zero: your own CSS wins.
   */
  :where(:has(> [data-map-panel-flow])) {
    display: flex;
    flex-direction: column;
  }

  :where(:has(> [data-map-panel-flow]))
    > :where(.maplibregl-map, .v-map-container) {
    flex: 1 1 0;
    min-height: 0;
  }
</style>

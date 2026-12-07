<script setup lang="ts">
  /**
   * A control panel for a map: a side panel on wide screens, a bottom sheet
   * with a drag handle on phones, and (with `peek`) a one-row bar when the
   * sheet is closed so the map keeps most of the screen.
   *
   * Place it after the map, inside the element that holds the map; that
   * element must be `position: relative`. The panel does not need a `VMap`
   * parent.
   *
   * On wide screens the panel stays open and has no close button, unless it
   * can be closed there: `default-open` is `false`, or `v-model:open` is used.
   */
  import { computed, nextTick, ref, toRef, useId, watch } from 'vue';
  import { useMapPanel } from './useMapPanel';
  import type { MapPanelSide } from './types';

  const props = withDefaults(
    defineProps<{
      /** Header text. Use the `header` slot for custom markup. */
      title?: string;
      /**
       * Open on wide screens at start. Phones start closed (or peek). With
       * `false`, the wide-screen panel also gets a close button.
       */
      defaultOpen?: boolean;
      /** On phones, show a one-row bar when the sheet is closed. */
      peek?: boolean;
      /** Width in px from which the side panel is used. */
      breakpoint?: number;
      /** Edge of the map for the side panel. */
      side?: MapPanelSide;
      /** CSS width of the side panel. */
      width?: string;
      /** Accessible label of the open button. */
      openLabel?: string;
      /** Accessible label of the close button. */
      closeLabel?: string;
    }>(),
    {
      title: '',
      defaultOpen: true,
      peek: false,
      breakpoint: 768,
      side: 'left',
      width: '18rem',
      openLabel: 'Open panel',
      closeLabel: 'Close panel',
    },
  );

  const openModel = defineModel<boolean | undefined>('open', {
    default: undefined,
  });

  const panel = useMapPanel({
    defaultOpen: toRef(props, 'defaultOpen'),
    peek: toRef(props, 'peek'),
    breakpoint: () => props.breakpoint,
    open: openModel,
  });
  const { isMobile, state, handleListeners } = panel;

  // A panel that the user can open, the user can close. Phones always can.
  // Wide screens can when the panel does not just stay open.
  const canClose = computed(
    () => isMobile.value || !props.defaultOpen || openModel.value !== undefined,
  );

  const panelId = `v-map-panel-${useId()}`;
  const sheetRef = ref<HTMLElement | null>(null);
  const openerRef = ref<HTMLElement | null>(null);

  const sideStyle = computed(() => ({ '--v-map-panel-width': props.width }));
  const panelClass = computed(() => [
    isMobile.value ? 'is-sheet' : 'is-side',
    { 'is-right': !isMobile.value && props.side === 'right' },
  ]);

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

  const onSheetKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') panel.close();
  };
</script>

<template>
  <div class="v-map-panel-root">
    <button
      v-if="state === 'closed'"
      ref="openerRef"
      type="button"
      class="v-map-panel-toggle"
      :class="{ 'is-right': side === 'right' || isMobile }"
      :aria-expanded="false"
      :aria-controls="panelId"
      @click="panel.open"
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M2 4h7M12 4h2M2 8h2M7 8h7M2 12h9M14 12h0"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <circle cx="10.5" cy="4" r="1.5" stroke="currentColor" />
        <circle cx="5.5" cy="8" r="1.5" stroke="currentColor" />
        <circle cx="12.5" cy="12" r="1.5" stroke="currentColor" />
      </svg>
      <span class="v-map-panel-sr-only">{{ openLabel }}</span>
    </button>

    <button
      v-if="state === 'peek'"
      ref="openerRef"
      type="button"
      class="v-map-panel-peek"
      :aria-expanded="false"
      :aria-controls="panelId"
      v-bind="handleListeners"
    >
      <span class="v-map-panel-handle" aria-hidden="true"></span>
      <span class="v-map-panel-peek-row">
        <span v-if="title" class="v-map-panel-title">{{ title }}</span>
        <span class="v-map-panel-peek-text"><slot name="peek"></slot></span>
      </span>
    </button>

    <Transition name="v-map-panel-fade">
      <div
        v-if="state === 'open' && isMobile"
        class="v-map-panel-backdrop"
        aria-hidden="true"
        @click="panel.close"
      ></div>
    </Transition>

    <Transition :name="isMobile ? 'v-map-panel-sheet' : 'v-map-panel-side'">
      <section
        v-if="state === 'open'"
        :id="panelId"
        ref="sheetRef"
        class="v-map-panel"
        :class="panelClass"
        :style="sideStyle"
        :aria-label="title || undefined"
        tabindex="-1"
        @keydown="onSheetKeydown"
      >
        <button
          v-if="isMobile"
          type="button"
          class="v-map-panel-handle-button"
          :aria-expanded="true"
          :aria-controls="panelId"
          v-bind="handleListeners"
        >
          <span class="v-map-panel-handle" aria-hidden="true"></span>
          <span class="v-map-panel-sr-only">{{ closeLabel }}</span>
        </button>
        <div
          v-if="title || $slots.header || canClose"
          class="v-map-panel-header"
        >
          <slot name="header">
            <h3 v-if="title" class="v-map-panel-title">{{ title }}</h3>
          </slot>
          <button
            v-if="canClose"
            type="button"
            class="v-map-panel-close"
            @click="panel.close"
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 4l8 8M12 4l-8 8"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
              />
            </svg>
            <span class="v-map-panel-sr-only">{{ closeLabel }}</span>
          </button>
        </div>
        <div class="v-map-panel-body">
          <slot></slot>
        </div>
      </section>
    </Transition>
  </div>
</template>

<style>
  .v-map-panel-root {
    display: contents;
  }

  .v-map-panel,
  .v-map-panel-toggle,
  .v-map-panel-peek {
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: 13px;
    color: var(--color-foreground, #111827);
    background: var(--color-background, #fff);
    border: 1px solid var(--color-border, #e5e7eb);
  }

  .v-map-panel {
    position: absolute;
    z-index: 30;
    overflow-y: auto;
    outline: none;
  }

  .v-map-panel.is-side {
    top: var(--v-map-panel-top, 1rem);
    left: 1rem;
    width: var(--v-map-panel-width, 18rem);
    max-width: calc(100% - 2rem);
    max-height: calc(100% - var(--v-map-panel-top, 1rem) - 1rem);
    padding: 1rem;
    border-radius: var(--radius, 0.5rem);
  }

  .v-map-panel.is-side.is-right {
    left: auto;
    right: 1rem;
  }

  .v-map-panel.is-sheet {
    left: 0;
    right: 0;
    bottom: 0;
    max-height: 70%;
    border-width: 1px 0 0;
    border-radius: var(--radius, 0.5rem) var(--radius, 0.5rem) 0 0;
    padding-bottom: env(safe-area-inset-bottom, 0);
  }

  .v-map-panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
  }

  .v-map-panel.is-sheet .v-map-panel-header {
    position: sticky;
    top: 0;
    z-index: 1;
    margin: 0;
    padding: 0.5rem 1rem;
    background: inherit;
    border-bottom: 1px solid var(--color-border, #e5e7eb);
  }

  .v-map-panel.is-sheet .v-map-panel-body {
    padding: 0.75rem 1rem 1rem;
  }

  .v-map-panel-title {
    margin: 0;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--color-muted-foreground, #6b7280);
  }

  .v-map-panel-toggle {
    position: absolute;
    z-index: 30;
    top: var(--v-map-panel-top, 1rem);
    left: 1rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    padding: 0;
    border-radius: var(--radius, 0.5rem);
    cursor: pointer;
  }

  .v-map-panel-toggle.is-right {
    left: auto;
    right: 0.75rem;
    top: var(--v-map-panel-toggle-top, 8rem);
  }

  .v-map-panel-toggle svg,
  .v-map-panel-close svg {
    width: 16px;
    height: 16px;
  }

  .v-map-panel-peek {
    position: absolute;
    z-index: 30;
    left: 0;
    right: 0;
    bottom: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 0.25rem;
    width: 100%;
    min-height: calc(
      var(--v-map-panel-peek-height, 2.875rem) +
        env(safe-area-inset-bottom, 0px)
    );
    padding: 0.375rem 1rem calc(0.625rem + env(safe-area-inset-bottom, 0px));
    border-width: 1px 0 0;
    border-radius: var(--radius, 0.5rem) var(--radius, 0.5rem) 0 0;
    text-align: left;
    cursor: pointer;
    touch-action: none;
  }

  .v-map-panel-peek-row {
    display: flex;
    align-items: baseline;
    gap: 0.75rem;
    min-width: 0;
  }

  .v-map-panel-peek-text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .v-map-panel-handle-button {
    display: flex;
    justify-content: center;
    width: 100%;
    padding: 0.5rem 0;
    border: 0;
    background: transparent;
    cursor: grab;
    touch-action: none;
  }

  .v-map-panel-handle {
    display: block;
    align-self: center;
    width: 2.5rem;
    height: 0.25rem;
    border-radius: 9999px;
    background: var(--color-border, #e5e7eb);
  }

  /*
   * The peek bar sits on the bottom edge of the map. Lift the bottom map
   * controls (scale, attribution) above it, so that they stay in view. This
   * needs the panel to follow the map element in the same parent.
   */
  .maplibregl-map:has(~ .v-map-panel-root > .v-map-panel-peek)
    :is(.maplibregl-ctrl-bottom-left, .maplibregl-ctrl-bottom-right) {
    bottom: calc(
      var(--v-map-panel-peek-height, 2.875rem) +
        env(safe-area-inset-bottom, 0px)
    );
  }

  .v-map-panel-close {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 1.75rem;
    height: 1.75rem;
    margin-left: auto;
    padding: 0;
    border: 0;
    border-radius: calc(var(--radius, 0.5rem) - 2px);
    background: transparent;
    color: var(--color-muted-foreground, #6b7280);
    cursor: pointer;
  }

  .v-map-panel-close:hover,
  .v-map-panel-toggle:hover {
    background: var(--color-accent, #f3f4f6);
  }

  .v-map-panel-toggle:focus-visible,
  .v-map-panel-peek:focus-visible,
  .v-map-panel-close:focus-visible,
  .v-map-panel-handle-button:focus-visible {
    outline: 2px solid var(--color-ring, var(--color-primary, #3b82f6));
    outline-offset: -2px;
  }

  .v-map-panel-backdrop {
    position: absolute;
    inset: 0;
    z-index: 20;
    background: rgb(0 0 0 / 0.4);
  }

  .v-map-panel-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  .v-map-panel-sheet-enter-active,
  .v-map-panel-sheet-leave-active {
    transition: transform 0.22s ease;
  }

  .v-map-panel-sheet-enter-from,
  .v-map-panel-sheet-leave-to {
    transform: translateY(100%);
  }

  .v-map-panel-side-enter-active,
  .v-map-panel-side-leave-active,
  .v-map-panel-fade-enter-active,
  .v-map-panel-fade-leave-active {
    transition:
      opacity 0.15s ease,
      transform 0.15s ease;
  }

  .v-map-panel-side-enter-from,
  .v-map-panel-side-leave-to {
    opacity: 0;
    transform: translateX(-0.5rem);
  }

  .v-map-panel-fade-enter-from,
  .v-map-panel-fade-leave-to {
    opacity: 0;
  }

  @media (prefers-reduced-motion: reduce) {
    .v-map-panel-sheet-enter-active,
    .v-map-panel-sheet-leave-active,
    .v-map-panel-side-enter-active,
    .v-map-panel-side-leave-active,
    .v-map-panel-fade-enter-active,
    .v-map-panel-fade-leave-active {
      transition: none;
    }
  }
</style>

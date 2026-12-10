<script setup lang="ts">
  import { computed, inject, onMounted, ref, watch } from 'vue';
  import { MapKey } from '../../utils';
  import { DeckLayersKey } from '../../layers/deckgl/_shared/deck-overlay-context';
  import { useMapControl } from '../_shared';
  import EyeIcon from './EyeIcon.vue';
  import { LayerControlKey, useLayerControl } from './use-layer-control';
  import type {
    ControlPlacement,
    LayerConfig,
    LayerControl,
    LayerControlGroupState,
    LayerControlLayerState,
    LayerGroupConfig,
  } from './types';

  export type { LayerConfig } from './types';

  const NO_LAYERS: LayerConfig[] = [];
  const NO_GROUPS: LayerGroupConfig[] = [];

  const props = withDefaults(
    defineProps<{
      /** Layer rows. Optional when `control` (or a provided control) is used. */
      layers?: LayerConfig[];
      /** Named, collapsible groups; a layer joins one with `LayerConfig.group`. */
      groups?: LayerGroupConfig[];
      /** Shared state from `useLayerControl()`; replaces `layers` / `groups`. */
      control?: LayerControl;
      /** A map corner, or `'inline'` to render in place (inside a panel). */
      position?: ControlPlacement;
      title?: string;
      collapsible?: boolean;
      collapsed?: boolean;
    }>(),
    {
      layers: undefined,
      groups: undefined,
      control: undefined,
      position: 'top-right',
      title: 'Layers',
      collapsible: true,
      collapsed: false,
    },
  );

  const emit = defineEmits<{
    'visibility-change': [data: { layerId: string; visible: boolean }];
    'opacity-change': [data: { layerId: string; opacity: number }];
    'group-visibility-change': [data: { groupId: string; visible: boolean }];
    'update:layers': [layers: LayerConfig[]];
  }>();

  const map = inject(MapKey, null);
  const deckLayers = inject(DeckLayersKey, null);
  const provided = inject(LayerControlKey, null);

  // The `control` prop wins. Without it, own `layers` make own state; with
  // neither, a provided control is used.
  const sharedControl = props.control ?? (props.layers ? null : provided);
  const ownsControl = sharedControl === null;
  const control: LayerControl =
    sharedControl ??
    useLayerControl({
      layers: () => props.layers ?? NO_LAYERS,
      groups: () => props.groups ?? NO_GROUPS,
    });
  control.connect(map, deckLayers);

  const containerRef = ref<HTMLElement | null>(null);
  const isCollapsed = ref(props.collapsed);

  // `useMapControl` does nothing for `'inline'`.
  if (map) {
    useMapControl(map, containerRef, props.position);
  } else if (props.position !== 'inline') {
    console.warn(
      `[VControlLayerGroup] position="${props.position}" needs a VMap parent. Outside a map, use position="inline".`,
    );
  }

  const rootClass = computed(() => ({
    'maplibregl-ctrl': props.position !== 'inline' && map !== null,
    'is-collapsed': isCollapsed.value,
    'is-inline': props.position === 'inline',
  }));

  // Class objects for the rows come from functions: one object per call and
  // no object literal in the list template.
  const collapsedClass = (collapsed: boolean) => ({
    'is-collapsed': collapsed,
  });
  const hiddenClass = (visible: boolean) => ({ 'is-hidden': !visible });
  const sectionClass = (group: LayerControlGroupState | null) => ({
    'v-layer-group-section': group !== null,
  });
  const rowClass = (layer: LayerControlLayerState) => ({
    'is-group-hidden': layer.visible && !layer.effectiveVisible,
  });

  /** Groups first, then layers without a known group. */
  const sections = computed(() => {
    const list: Array<{
      group: LayerControlGroupState | null;
      rows: LayerControlLayerState[];
    }> = control.groups.value.map((group) => ({ group, rows: group.layers }));
    if (control.ungrouped.value.length > 0) {
      list.push({ group: null, rows: control.ungrouped.value });
    }
    return list;
  });

  const toggleVisibility = (layer: LayerControlLayerState) => {
    const visible = !layer.visible;
    control.setVisible(layer.id, visible);
    emit('visibility-change', { layerId: layer.id, visible });
  };

  const handleOpacityInput = (layer: LayerControlLayerState, event: Event) => {
    const opacity = Number((event.target as HTMLInputElement).value) / 100;
    control.setOpacity(layer.id, opacity);
    emit('opacity-change', { layerId: layer.id, opacity });
  };

  const toggleGroup = (group: LayerControlGroupState) => {
    const visible = !group.visible;
    control.setGroupVisible(group.id, visible);
    emit('group-visibility-change', { groupId: group.id, visible });
  };

  const rowSlotProps = (layer: LayerControlLayerState) => ({
    layer: layer.config,
    state: layer,
    setVisible: (visible: boolean) => control.setVisible(layer.id, visible),
    setOpacity: (opacity: number) => control.setOpacity(layer.id, opacity),
    showOnly: () => control.showOnly(layer.id),
    control,
  });

  const groupSlotProps = (group: LayerControlGroupState) => ({
    group: group.config,
    state: group,
    setVisible: (visible: boolean) =>
      control.setGroupVisible(group.id, visible),
    control,
  });

  const toggleCollapse = () => {
    if (props.collapsible) isCollapsed.value = !isCollapsed.value;
  };

  watch(
    () => props.collapsed,
    (value) => {
      isCollapsed.value = value;
    },
  );

  onMounted(() => {
    const result = control.apply();
    if (!ownsControl) return;
    // As before: the first pass reports each layer it reached.
    for (const layer of control.layers.value) {
      if (result[layer.id]?.visible) {
        emit('visibility-change', {
          layerId: layer.id,
          visible: layer.visible,
        });
      }
      if (result[layer.id]?.opacity) {
        emit('opacity-change', { layerId: layer.id, opacity: layer.opacity });
      }
    }
  });
</script>

<template>
  <div ref="containerRef" class="v-layer-group" :class="rootClass">
    <button
      v-if="collapsible"
      type="button"
      class="v-layer-group-header"
      :aria-expanded="!isCollapsed"
      @click="toggleCollapse"
    >
      <span class="v-layer-group-title">{{ title }}</span>
      <svg
        class="v-layer-group-chevron"
        :class="collapsedClass(isCollapsed)"
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 5L7 9L11 5"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <div v-else class="v-layer-group-header is-static">
      <span class="v-layer-group-title">{{ title }}</span>
    </div>

    <div v-if="!isCollapsed" class="v-layer-group-content">
      <div
        v-for="section in sections"
        :key="section.group?.id ?? '__ungrouped__'"
        :class="sectionClass(section.group)"
        :role="section.group ? 'group' : undefined"
        :aria-label="section.group?.config.title"
      >
        <div v-if="section.group" class="v-layer-group-section-header">
          <button
            type="button"
            class="v-layer-group-section-toggle"
            :aria-expanded="!section.group.collapsed"
            @click="control.toggleGroupCollapsed(section.group.id)"
          >
            <svg
              class="v-layer-group-chevron"
              :class="collapsedClass(section.group.collapsed)"
              width="12"
              height="12"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 5L7 9L11 5"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span class="v-layer-group-section-title">{{
              section.group.config.title
            }}</span>
          </button>
          <slot
            name="group-actions"
            v-bind="groupSlotProps(section.group)"
          ></slot>
          <button
            type="button"
            class="v-layer-group-toggle"
            :class="hiddenClass(section.group.visible)"
            :aria-pressed="section.group.visible"
            :aria-label="`${section.group.visible ? 'Hide' : 'Show'} ${section.group.config.title}`"
            @click="toggleGroup(section.group)"
          >
            <EyeIcon :open="section.group.visible" />
          </button>
        </div>

        <template v-if="!section.group || !section.group.collapsed">
          <div
            v-for="layer in section.rows"
            :key="layer.id"
            class="v-layer-group-item"
            :class="rowClass(layer)"
          >
            <div class="v-layer-group-item-header">
              <span class="v-layer-group-item-title">{{
                layer.config.title
              }}</span>
              <slot name="layer-actions" v-bind="rowSlotProps(layer)"></slot>
              <button
                type="button"
                class="v-layer-group-toggle"
                :class="hiddenClass(layer.visible)"
                :aria-pressed="layer.visible"
                :title="layer.visible ? 'Hide layer' : 'Show layer'"
                @click="toggleVisibility(layer)"
              >
                <EyeIcon :open="layer.visible" />
              </button>
            </div>
            <div class="v-layer-group-slider-row">
              <input
                type="range"
                min="0"
                max="100"
                :value="Math.round(layer.opacity * 100)"
                class="v-layer-group-slider"
                :aria-label="`${layer.config.title} opacity`"
                :disabled="!layer.effectiveVisible"
                @input="handleOpacityInput(layer, $event)"
              />
              <span class="v-layer-group-value"
                >{{ Math.round(layer.opacity * 100) }}%</span
              >
            </div>
          </div>
        </template>
      </div>
    </div>

    <slot></slot>
  </div>
</template>

<style>
  .v-layer-group {
    min-width: 140px;
    max-width: 280px;
    margin: 10px;
    background: var(--color-card, #fff);
    border-radius: var(--radius, 0.5rem);
    border: 1px solid var(--color-border, #e5e7eb);
    box-shadow:
      0 1px 3px 0 rgb(0 0 0 / 0.1),
      0 1px 2px -1px rgb(0 0 0 / 0.1);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: 12px;
    overflow: hidden;
    /* Required: MapLibre control containers have pointer-events:none */
    pointer-events: auto;
  }

  .v-layer-group-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: 36px;
    padding: 8px 10px;
    border: none;
    border-bottom: 1px solid var(--color-border, #e5e7eb);
    background: transparent;
    cursor: pointer;
    text-align: left;
    line-height: 1;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .v-layer-group-header.is-static {
    cursor: default;
  }

  .v-layer-group-header:not(.is-static):hover {
    background: var(--color-accent, #f3f4f6);
  }

  .v-layer-group-header:focus {
    outline: none;
  }

  .v-layer-group-header:focus-visible {
    outline: 2px solid var(--color-primary, #3b82f6);
    outline-offset: -2px;
  }

  .v-layer-group.is-collapsed .v-layer-group-header {
    border-bottom: none;
  }

  .v-layer-group-title {
    font-weight: 500;
    font-size: 11px;
    color: var(--color-card-foreground, #111827);
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .v-layer-group-chevron {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 14px;
    height: 14px;
    color: var(--color-muted-foreground, #6b7280);
    transition: transform 0.15s ease;
    flex-shrink: 0;
  }

  .v-layer-group-chevron.is-collapsed {
    transform: rotate(-90deg);
  }

  .v-layer-group-content {
    display: flex;
    flex-direction: column;
  }

  .v-layer-group-item {
    padding: 6px 10px 8px;
    border-bottom: 1px solid var(--color-border, #e5e7eb);
  }

  .v-layer-group-item:last-child {
    border-bottom: none;
  }

  .v-layer-group-item-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }

  .v-layer-group-item-title {
    font-weight: 500;
    font-size: 11px;
    color: var(--color-foreground, #374151);
    line-height: 1.2;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }

  .v-layer-group-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    padding: 0;
    border: none;
    border-radius: calc(var(--radius, 0.5rem) - 2px);
    background: transparent;
    color: var(--color-foreground, #374151);
    cursor: pointer;
    transition:
      background 0.15s ease,
      color 0.15s ease;
    flex-shrink: 0;
  }

  .v-layer-group-toggle svg {
    width: 14px;
    height: 14px;
  }

  .v-layer-group-toggle:hover {
    background: var(--color-accent, #f3f4f6);
  }

  .v-layer-group-toggle.is-hidden {
    color: var(--color-muted-foreground, #9ca3af);
  }

  .v-layer-group-slider-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .v-layer-group-slider {
    flex: 1;
    height: 3px;
    border-radius: 2px;
    background: var(--color-secondary, #e5e7eb);
    cursor: pointer;
    -webkit-appearance: none;
    appearance: none;
  }

  .v-layer-group-slider:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .v-layer-group-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--color-primary, #3b82f6);
    cursor: pointer;
    border: 2px solid #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);
  }

  .v-layer-group-slider::-moz-range-thumb {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--color-primary, #3b82f6);
    cursor: pointer;
    border: 2px solid #fff;
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);
  }

  .v-layer-group-slider:disabled::-webkit-slider-thumb {
    cursor: not-allowed;
  }

  .v-layer-group-slider:disabled::-moz-range-thumb {
    cursor: not-allowed;
  }

  .v-layer-group-slider:focus {
    outline: none;
  }

  .v-layer-group-slider:focus::-webkit-slider-thumb {
    box-shadow: 0 0 0 3px
      color-mix(in srgb, var(--color-primary, #3b82f6) 20%, transparent);
  }

  .v-layer-group-value {
    font-size: 10px;
    font-weight: 500;
    color: var(--color-muted-foreground, #6b7280);
    font-variant-numeric: tabular-nums;
    min-width: 28px;
    text-align: right;
  }

  .v-layer-group.is-inline {
    min-width: 0;
    max-width: none;
    margin: 0;
  }

  .v-layer-group-section + .v-layer-group-section,
  .v-layer-group-section + div {
    border-top: 1px solid var(--color-border, #e5e7eb);
  }

  .v-layer-group-section-header {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 10px 2px 6px;
  }

  .v-layer-group-section-toggle {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 4px;
    min-width: 0;
    padding: 2px 4px;
    border: none;
    border-radius: calc(var(--radius, 0.5rem) - 2px);
    background: transparent;
    color: var(--color-muted-foreground, #6b7280);
    font: inherit;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    text-align: left;
  }

  .v-layer-group-section-toggle:hover {
    color: var(--color-foreground, #111827);
  }

  .v-layer-group-section-toggle:focus-visible {
    outline: 2px solid var(--color-primary, #3b82f6);
    outline-offset: -2px;
  }

  .v-layer-group-section-title {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .v-layer-group-item.is-group-hidden .v-layer-group-item-title {
    color: var(--color-muted-foreground, #6b7280);
  }

  .v-layer-group-item-header > .v-layer-group-item-title {
    flex: 1;
  }
</style>

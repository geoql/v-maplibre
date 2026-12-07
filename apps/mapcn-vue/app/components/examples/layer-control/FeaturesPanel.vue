<script setup lang="ts">
  import type { LayerControlFeaturesPanelProps } from '~/types/layer-control';

  defineProps<LayerControlFeaturesPanelProps>();
</script>

<template>
  <div class="mt-4 bg-muted/50 p-4">
    <h3 class="mb-2 font-medium">
      {{
        groupActive ? 'VControlLayerGroup Features' : 'VControlLayer Features'
      }}
    </h3>
    <ul v-if="!groupActive" class="space-y-2 text-sm text-muted-foreground">
      <li>
        <strong class="text-foreground">Visibility Toggle:</strong>
        Click the button to show/hide the layer instantly.
      </li>
      <li>
        <strong class="text-foreground">Opacity Slider:</strong>
        Drag the slider to adjust layer transparency (0-100%).
      </li>
      <li>
        <strong class="text-foreground">Auto-Detection:</strong>
        Automatically detects if layer is MapLibre or deck.gl.
      </li>
      <li>
        <strong class="text-foreground">v-model Support:</strong>
        Use <code>v-model:visible</code> and <code>v-model:opacity</code> for
        two-way binding.
      </li>
    </ul>
    <ul v-else class="space-y-2 text-sm text-muted-foreground">
      <li>
        <strong class="text-foreground">Multiple Layers:</strong>
        Control multiple layers in a single collapsible panel.
      </li>
      <li>
        <strong class="text-foreground">Collapsible Panel:</strong>
        Click the header to expand/collapse the layer list.
      </li>
      <li>
        <strong class="text-foreground">Per-Layer Controls:</strong>
        Each layer has its own visibility toggle and opacity slider.
      </li>
      <li>
        <strong class="text-foreground">Mixed Layer Types:</strong>
        Supports both MapLibre and deck.gl layers in the same group.
      </li>
    </ul>
  </div>
</template>

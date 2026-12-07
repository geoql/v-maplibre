<script setup lang="ts">
  import type {
    LayerPanelAction,
    LayerPanelActionsEmits,
    LayerPanelActionsProps,
  } from '~/types/layer-panel';

  const props = defineProps<LayerPanelActionsProps>();
  const emit = defineEmits<LayerPanelActionsEmits>();

  const open = ref(false);
  const menuId = `layer-actions-${useId()}`;

  function run(action: LayerPanelAction): void {
    open.value = false;
    if (action === 'zoom') emit('zoom', props.layerId);
    else if (action === 'only') emit('only');
    else emit('remove', props.layerId);
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') open.value = false;
  }
</script>

<template>
  <div class="relative" @keydown="onKeydown">
    <button
      type="button"
      class="flex size-6 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      :aria-expanded="open"
      :aria-controls="menuId"
      :aria-label="`Actions for ${title}`"
      @click="open = !open"
    >
      <Icon name="lucide:ellipsis" class="size-4" />
    </button>
    <div
      v-if="open"
      :id="menuId"
      class="absolute right-0 top-7 z-10 flex w-40 flex-col rounded-md border border-border bg-background p-1 text-xs"
    >
      <button
        type="button"
        class="rounded-sm px-2 py-1.5 text-left hover:bg-muted"
        @click="run('zoom')"
      >
        Zoom to layer
      </button>
      <button
        type="button"
        class="rounded-sm px-2 py-1.5 text-left hover:bg-muted"
        @click="run('only')"
      >
        Show only this
      </button>
      <button
        type="button"
        class="rounded-sm px-2 py-1.5 text-left text-destructive hover:bg-muted"
        @click="run('remove')"
      >
        Remove from list
      </button>
    </div>
  </div>
</template>

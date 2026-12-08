<script setup lang="ts">
  import { motion, AnimatePresence } from 'motion-v';
  import type { MapPanelProps } from '~/types/components';

  const { showFps } = useFpsMeter();

  const props = withDefaults(defineProps<MapPanelProps>(), {
    title: '',
    defaultOpen: true,
    panelWidth: 'w-72',
  });

  const open = defineModel<boolean | undefined>('open', {
    default: undefined,
  });

  const { isMobile, isOpen, toggle } = useMapPanel(
    open,
    () => props.defaultOpen,
  );
</script>

<template>
  <MapPanelToggleButton
    v-if="isMobile && !isOpen"
    :expanded="isOpen"
    @toggle="toggle"
  />

  <AnimatePresence>
    <!-- Mobile sheet backdrop: dims map + bottom-anchored map controls (Legend,
      attribution) so the sheet sits visually above them while open. -->
    <motion.div
      v-if="isOpen && isMobile"
      key="mobile-backdrop"
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :exit="{ opacity: 0 }"
      :transition="{ duration: 0.15 }"
      class="absolute inset-0 z-20 bg-black/40"
      aria-hidden="true"
      @click="toggle"
    ></motion.div>

    <motion.div
      v-if="isOpen && isMobile"
      id="map-panel"
      key="mobile-sheet"
      :initial="{ y: '100%' }"
      :animate="{ y: 0 }"
      :exit="{ y: '100%' }"
      :transition="{ type: 'spring', stiffness: 320, damping: 32 }"
      class="absolute inset-x-0 bottom-0 z-30 max-h-7/10 min-h-sheet-peek overflow-y-auto rounded-t-md border-t border-border bg-background pb-safe shadow-lg"
    >
      <div
        class="mx-auto mt-2 mb-2 h-1 w-10 rounded-full bg-border"
        aria-hidden="true"
      ></div>
      <MapPanelSheetHeader :title="title" @close="toggle">
        <template v-if="$slots.header" #header>
          <slot name="header" />
        </template>
      </MapPanelSheetHeader>
      <div class="px-4 pb-4 pt-3">
        <slot></slot>
      </div>
    </motion.div>

    <motion.div
      v-else-if="isOpen"
      id="map-panel"
      key="desktop-side"
      :initial="{ opacity: 0, x: -20, scale: 0.96 }"
      :animate="{ opacity: 1, x: 0, scale: 1 }"
      :exit="{ opacity: 0, x: -20, scale: 0.96 }"
      :transition="{ type: 'spring', stiffness: 320, damping: 26 }"
      :class="[
        'absolute left-4 z-20 max-h-viewport-padded overflow-y-auto rounded-md border border-border bg-background p-4 shadow-lg',
        showFps ? 'top-14' : 'top-4',
        panelWidth,
      ]"
    >
      <div v-if="title || $slots.header" class="mb-3">
        <slot name="header">
          <h3
            class="font-mono text-caption uppercase tracking-caps text-muted-foreground"
          >
            {{ title }}
          </h3>
        </slot>
      </div>
      <slot></slot>
    </motion.div>
  </AnimatePresence>
</template>

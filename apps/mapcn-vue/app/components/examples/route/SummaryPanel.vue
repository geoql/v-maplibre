<script setup lang="ts">
  import type {
    RouteSummaryPanelEmits,
    RouteSummaryPanelProps,
  } from '~/types/route';
  import { motion, AnimatePresence } from 'motion-v';

  defineProps<RouteSummaryPanelProps>();
  const emit = defineEmits<RouteSummaryPanelEmits>();
</script>

<template>
  <button
    class="absolute top-4 left-4 z-10 flex size-9 items-center justify-center rounded-lg bg-background/95 shadow-lg backdrop-blur-sm transition-colors hover:bg-accent"
    :class="toggleClass"
    @click="emit('toggle')"
  >
    <Icon
      :name="open ? 'lucide:panel-left-close' : 'lucide:panel-left-open'"
      class="size-4"
    />
  </button>

  <AnimatePresence>
    <motion.div
      v-if="open"
      :initial="{ opacity: 0, x: -20, scale: 0.95 }"
      :animate="{ opacity: 1, x: 0, scale: 1 }"
      :exit="{ opacity: 0, x: -20, scale: 0.95 }"
      :transition="{ type: 'spring', stiffness: 300, damping: 25 }"
      class="absolute top-16 left-4 z-10 w-72 max-h-float-panel overflow-auto rounded-xl bg-background/95 shadow-lg backdrop-blur-sm"
    >
      <ExamplesRouteTripSummary v-bind="summaryProps" />

      <!-- Journey stops -->
      <ExamplesRouteJourneyList v-bind="journeyProps" />

      <div
        class="flex items-center gap-2 border-t border-border px-4 py-2 text-xs text-muted-foreground"
      >
        <Icon name="lucide:move" class="size-3.5" />
        <span>Drag markers to adjust stops</span>
      </div>
    </motion.div>
  </AnimatePresence>
</template>

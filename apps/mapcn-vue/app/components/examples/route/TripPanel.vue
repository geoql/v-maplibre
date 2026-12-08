<script setup lang="ts">
  import type { RouteTripPanelEmits, RouteTripPanelProps } from '~/types/route';
  import { motion, AnimatePresence } from 'motion-v';

  defineProps<RouteTripPanelProps>();
  const emit = defineEmits<RouteTripPanelEmits>();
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
      v-if="open && trip"
      :initial="{ opacity: 0, x: -20, scale: 0.95 }"
      :animate="{ opacity: 1, x: 0, scale: 1 }"
      :exit="{ opacity: 0, x: -20, scale: 0.95 }"
      :transition="{ type: 'spring', stiffness: 300, damping: 25 }"
      class="absolute top-16 left-4 z-10 w-80 max-h-float-panel overflow-auto rounded-xl bg-background/95 shadow-lg backdrop-blur-sm"
    >
      <div class="p-4">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h2 class="text-sm font-semibold tracking-tight">
              {{ trip.title }}
            </h2>
            <p class="mt-0.5 text-xs text-muted-foreground">
              {{ trip.duration }} &bull; {{ trip.budget }} budget
            </p>
          </div>
          <button
            class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-muted"
            :disabled="loading"
            @click="emit('regenerate')"
          >
            <Icon
              name="lucide:refresh-cw"
              :class="['size-3', loading && 'animate-spin']"
            />
            Regenerate
          </button>
        </div>

        <!-- Route Highlights -->
        <div class="mt-3 border-t border-border pt-3">
          <h3
            class="mb-2 text-xs font-medium tracking-wider text-muted-foreground uppercase"
          >
            Route Highlights
          </h3>
          <div class="flex flex-wrap gap-1.5">
            <div
              v-for="(highlight, index) in trip.highlights"
              :key="`route-highlight-${index}`"
              class="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary dark:text-primary"
            >
              <Icon name="lucide:map-pin" class="size-3" />
              {{ highlight.name }}
            </div>
          </div>
        </div>
      </div>

      <!-- Day Cards -->
      <ExamplesRouteDayCardList v-bind="daysProps" />
    </motion.div>
  </AnimatePresence>
</template>

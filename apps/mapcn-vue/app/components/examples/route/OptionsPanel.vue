<script setup lang="ts">
  import type {
    RouteOptionsPanelEmits,
    RouteOptionsPanelProps,
  } from '~/types/route';
  import { motion, AnimatePresence } from 'motion-v';
  import {
    formatDuration,
    formatDistance,
  } from '~/composables/use-route-utils';

  defineProps<RouteOptionsPanelProps>();
  const emit = defineEmits<RouteOptionsPanelEmits>();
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
      class="absolute top-16 left-4 z-10 w-80 max-h-float-panel overflow-auto rounded-lg bg-background/95 shadow-lg backdrop-blur-sm"
    >
      <div class="p-3">
        <div
          v-if="loading"
          class="flex items-center gap-2 py-4 text-muted-foreground"
        >
          <Icon name="lucide:loader-2" class="size-4 animate-spin" />
          <span>Calculating routes...</span>
        </div>

        <template v-else>
          <div class="space-y-2">
            <button
              v-for="(route, index) in routes"
              :key="`${route.duration}-${route.distance}`"
              :class="optionClass(index)"
              @click="emit('select', index)"
            >
              <div class="flex items-center gap-2">
                <Icon
                  name="lucide:clock"
                  class="size-3.5 text-muted-foreground"
                />
                <span class="text-sm font-semibold">{{
                  formatDuration(route.duration)
                }}</span>
                <Icon
                  name="lucide:route"
                  class="ml-1 size-3.5 text-muted-foreground"
                />
                <span class="text-sm text-muted-foreground">{{
                  formatDistance(route.distance)
                }}</span>
                <span
                  v-if="index === 0"
                  class="ml-auto rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success dark:text-success"
                >
                  Fastest
                </span>
              </div>
            </button>
          </div>

          <div
            v-if="routes.length === 0 && !loading"
            class="rounded-lg border border-border bg-card p-3 text-center text-sm text-muted-foreground"
          >
            No routes available
          </div>
        </template>

        <div class="mt-3 space-y-1.5 border-t border-border pt-3">
          <div class="flex items-center gap-2 text-sm">
            <div class="size-2.5 rounded-full bg-destructive"></div>
            <span class="text-muted-foreground">Rotterdam</span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <div class="size-2.5 rounded-full bg-success"></div>
            <span class="text-muted-foreground">Amsterdam</span>
          </div>
        </div>
      </div>
    </motion.div>
  </AnimatePresence>
</template>

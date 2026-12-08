<script setup lang="ts">
  import type {
    RouteDeliveryPanelEmits,
    RouteDeliveryPanelProps,
  } from '~/types/route';
  import { motion, AnimatePresence } from 'motion-v';
  import {
    formatDuration,
    formatDistanceKm,
  } from '~/composables/use-route-utils';

  defineProps<RouteDeliveryPanelProps>();
  const emit = defineEmits<RouteDeliveryPanelEmits>();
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
      class="absolute top-16 left-4 z-10 w-64 rounded-xl bg-background/95 shadow-lg backdrop-blur-sm"
    >
      <div class="p-4">
        <div class="mb-4 flex items-center gap-3">
          <div
            class="flex size-10 items-center justify-center rounded-full bg-primary/10"
          >
            <Icon name="lucide:truck" class="size-5 text-primary" />
          </div>
          <div>
            <div class="font-semibold">Order #12847</div>
            <div class="text-sm text-muted-foreground">
              <span class="inline-flex items-center gap-1">
                <span
                  class="size-2 animate-pulse rounded-full bg-success"
                ></span>
                On the way
              </span>
            </div>
          </div>
        </div>

        <div
          v-if="routeInfo"
          class="flex items-center justify-between border-t border-border pt-4"
        >
          <div>
            <div class="text-2xl font-bold">
              {{ formatDuration(routeInfo.duration) }}
            </div>
            <div class="text-sm text-muted-foreground">Estimated arrival</div>
          </div>
          <div class="text-right">
            <div class="text-lg font-semibold">
              {{ formatDistanceKm(routeInfo.distance) }}
            </div>
            <div class="text-sm text-muted-foreground">Distance</div>
          </div>
        </div>

        <div
          v-if="loading"
          class="flex items-center gap-2 text-muted-foreground"
        >
          <Icon name="lucide:loader-2" class="size-4 animate-spin" />
          <span>Calculating route...</span>
        </div>
      </div>

      <ExamplesRouteDeliveryStops />
    </motion.div>
  </AnimatePresence>
</template>

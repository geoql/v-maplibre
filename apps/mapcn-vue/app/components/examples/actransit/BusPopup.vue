<script setup lang="ts">
  import { AnimatePresence, motion } from 'motion-v';
  import type {
    ActransitBusPopupEmits,
    ActransitBusPopupProps,
  } from '~/types/actransit';

  defineProps<ActransitBusPopupProps>();
  const emit = defineEmits<ActransitBusPopupEmits>();
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="bus"
      :initial="{ opacity: 0, y: 10, scale: 0.95 }"
      :animate="{ opacity: 1, y: 0, scale: 1 }"
      :exit="{ opacity: 0, y: 10, scale: 0.95 }"
      :transition="{ type: 'spring', stiffness: 400, damping: 30 }"
      class="absolute bottom-4 left-1/2 z-20 w-56 -translate-x-1/2 rounded-lg bg-background/95 p-4 shadow-lg backdrop-blur-sm"
    >
      <button
        class="absolute top-2 right-2 flex size-6 items-center justify-center rounded-md hover:bg-muted"
        @click="emit('close')"
      >
        <Icon name="lucide:x" class="size-4" />
      </button>
      <div class="space-y-1.5">
        <div class="font-semibold">Route: {{ bus.routeId }}</div>
        <div class="text-sm text-muted-foreground">Trip: {{ bus.tripId }}</div>
        <div class="text-sm text-muted-foreground">
          Bearing: {{ Math.round(bus.bearing) }}°
        </div>
        <div class="text-sm text-muted-foreground">
          Speed: {{ msToMph(bus.speed) }} mph
        </div>
        <div v-if="avgSpeed !== null" class="text-sm text-muted-foreground">
          Avg Speed: {{ msToMph(avgSpeed) }} mph
        </div>
      </div>
    </motion.div>
  </AnimatePresence>
</template>

<script setup lang="ts">
  import { AnimatePresence, motion } from 'motion-v';
  import type {
    ActransitStopPopupEmits,
    ActransitStopPopupProps,
  } from '~/types/actransit';

  defineProps<ActransitStopPopupProps>();
  const emit = defineEmits<ActransitStopPopupEmits>();
</script>

<template>
  <AnimatePresence>
    <motion.div
      v-if="stop && !busSelected"
      :initial="{ opacity: 0, y: 10, scale: 0.95 }"
      :animate="{ opacity: 1, y: 0, scale: 1 }"
      :exit="{ opacity: 0, y: 10, scale: 0.95 }"
      :transition="{ type: 'spring', stiffness: 400, damping: 30 }"
      class="absolute bottom-4 left-1/2 z-20 w-72 -translate-x-1/2 rounded-lg bg-background/95 p-4 shadow-lg backdrop-blur-sm"
    >
      <button
        class="absolute top-2 right-2 flex size-6 items-center justify-center rounded-md hover:bg-muted"
        @click="emit('close')"
      >
        <Icon name="lucide:x" class="size-4" />
      </button>
      <div class="space-y-2">
        <div class="font-semibold">Stop ID: {{ stop.stpid }}</div>
        <div class="text-sm text-muted-foreground">Name: {{ stop.name }}</div>
        <div class="text-sm text-muted-foreground">
          Routes: {{ stop.routeNames.join(', ') }}
        </div>
      </div>
    </motion.div>
  </AnimatePresence>
</template>

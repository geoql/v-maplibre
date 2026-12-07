<script setup lang="ts">
  import type {
    EarthquakeGlobeInfoPanelEmits,
    EarthquakeGlobeInfoPanelProps,
  } from '~/types/earthquake';

  defineProps<EarthquakeGlobeInfoPanelProps>();
  const emit = defineEmits<EarthquakeGlobeInfoPanelEmits>();
</script>

<template>
  <Transition name="slide-up">
    <div
      v-if="quake"
      class="absolute bottom-3 left-3 z-10 max-w-padded rounded-lg border border-primary/20 bg-popover/90 p-4 shadow-glow-primary backdrop-blur-xl sm:w-72"
    >
      <button
        class="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
        @click="emit('close')"
      >
        <Icon name="lucide:x" class="size-3.5" />
      </button>

      <h3
        class="mb-3 pr-7 text-sm font-bold uppercase leading-tight tracking-wider text-primary"
      >
        {{ quake.place }}
      </h3>

      <div class="mb-3 space-y-1 text-xs text-white/70">
        <p>Magnitude: {{ quake.magnitude.toFixed(1) }}</p>
        <p>Depth: {{ quake.depth.toFixed(0) }} km</p>
        <p>Time: {{ formattedTime }}</p>
      </div>

      <div class="space-y-2.5">
        <div>
          <div class="mb-1 flex items-center justify-between text-xs">
            <span class="font-medium tracking-wider text-white/40">
              MAGNITUDE
            </span>
            <span class="font-mono text-xs font-bold text-primary">
              {{ quake.magnitude.toFixed(1) }}
            </span>
          </div>
          <div class="h-2 rounded-full bg-white/5">
            <div
              class="h-full rounded-full bg-gradient-to-r from-primary to-primary shadow-glow-cyan transition-all duration-500"
              :style="{ width: magnitudeBarWidth }"
            ></div>
          </div>
        </div>
        <div>
          <div class="mb-1 flex items-center justify-between text-xs">
            <span class="font-medium tracking-wider text-white/40">DEPTH</span>
            <span class="font-mono text-xs font-bold text-warning">
              {{ quake.depth.toFixed(0) }} km
            </span>
          </div>
          <div class="h-2 rounded-full bg-white/5">
            <div
              class="h-full rounded-full bg-gradient-to-r from-warning to-destructive shadow-glow-orange transition-all duration-500"
              :style="{ width: depthBarWidth }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
  .slide-up-enter-active,
  .slide-up-leave-active {
    transition: all 0.3s ease;
  }
  .slide-up-enter-from,
  .slide-up-leave-to {
    opacity: 0;
    transform: translateY(10px);
  }
</style>

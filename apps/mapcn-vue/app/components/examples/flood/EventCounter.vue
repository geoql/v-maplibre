<script setup lang="ts">
  import type { FloodEventCounterProps } from '~/types/flood';

  defineProps<FloodEventCounterProps>();
</script>

<template>
  <Transition name="fade">
    <div
      v-if="total > 0"
      class="absolute left-3 top-3 z-10 rounded-lg border border-border bg-card/80 px-3 py-2 backdrop-blur-sm"
    >
      <div class="flex items-center gap-3 text-xs">
        <span class="font-mono text-foreground">{{
          (loading ? loaded : pointCount).toLocaleString()
        }}</span>
        <span v-if="loading" class="text-muted-foreground">
          / {{ total.toLocaleString() }} ({{ progress }}%)
        </span>
        <span v-else class="text-muted-foreground">events</span>
        <span class="text-muted-foreground/40">·</span>
        <span class="text-muted-foreground">{{ layerModeLabel }}</span>
        <Icon
          v-if="loading"
          name="lucide:loader-2"
          class="size-3 animate-spin text-primary"
        />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.3s ease;
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>

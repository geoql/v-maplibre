<script setup lang="ts">
  import type { BorderSurveillanceAlertBannerProps } from '~/types/defense-border';

  const props = defineProps<BorderSurveillanceAlertBannerProps>();
</script>

<template>
  <div
    v-if="props.activeAlerts > 0"
    class="absolute bottom-4 left-1/2 z-10 -translate-x-1/2"
  >
    <div
      class="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive backdrop-blur-sm"
    >
      <Icon name="lucide:shield-alert" class="size-4 shrink-0" />
      <span>{{ props.activeAlerts }} high-alert intrusion zones active</span>
    </div>
  </div>
</template>

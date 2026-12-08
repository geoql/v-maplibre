<script setup lang="ts">
  import type { GoogleFloodGaugeMetaProps } from '~/types/flood';

  defineProps<GoogleFloodGaugeMetaProps>();

  function formatTime(iso: string): string {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
</script>

<template>
  <p v-if="gauge.riverName" class="text-xs text-muted-foreground">
    <Icon name="lucide:waves" class="mr-1 inline size-3" />
    {{ gauge.riverName }}
  </p>
  <p
    v-if="gauge.stationName !== gauge.gaugeId"
    class="text-2xs font-mono text-muted-foreground/60"
  >
    {{ gauge.gaugeId }}
  </p>
  <div class="border-t border-border pt-1 text-caption text-muted-foreground">
    <Icon name="lucide:clock" class="mr-1 inline size-3" />
    {{ formatTime(gauge.issuedTime) }}
  </div>
</template>

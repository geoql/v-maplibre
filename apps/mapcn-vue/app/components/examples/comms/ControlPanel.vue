<script setup lang="ts">
  import type {
    CommsControlPanelEmits,
    CommsControlPanelProps,
  } from '~/types/defense-comms';

  const emit = defineEmits<CommsControlPanelEmits>();

  defineProps<CommsControlPanelProps>();
</script>

<template>
  <div class="space-y-4 p-4">
    <ExamplesCommsNodeTypeList
      :active-node-types="activeNodeTypes"
      :node-types="nodeTypes"
      @toggle-type="emit('toggleType', $event)"
    />

    <ExamplesCommsStatsGrid :stats="stats" />

    <ExamplesCommsLinkHealth :links="links" />

    <div class="rounded-lg border border-border bg-muted/50 p-3">
      <p class="text-xs text-muted-foreground">
        <strong>Demo:</strong> Tactical communications network with HQ, relay,
        and field unit nodes. Links degrade and recover dynamically, simulating
        real-world signal conditions.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type {
    CommsNodeTypeListEmits,
    CommsNodeTypeListProps,
    NodeType,
  } from '~/types/defense-comms';

  const props = defineProps<CommsNodeTypeListProps>();

  const emit = defineEmits<CommsNodeTypeListEmits>();

  function rgbToStyle(c: [number, number, number]): string {
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  }

  function getNodeTypeClass(type: NodeType): string {
    return props.activeNodeTypes.has(type) ? '' : 'opacity-40';
  }

  // Stable per-node style objects so the v-for does not allocate on re-render
  const nodeTypeRows = computed(() =>
    props.nodeTypes.map((nt) => ({
      ...nt,
      dotStyle: { backgroundColor: rgbToStyle(nt.color) },
    })),
  );
</script>

<template>
  <div class="rounded-lg border border-border bg-card p-3">
    <h3 class="mb-3 text-sm font-semibold">Node Types</h3>
    <div class="space-y-2">
      <button
        v-for="nt in nodeTypeRows"
        :key="nt.type"
        class="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
        :class="getNodeTypeClass(nt.type)"
        @click="emit('toggleType', nt.type)"
      >
        <span class="size-2.5 rounded-full" :style="nt.dotStyle" />
        <Icon :name="nt.icon" class="size-4" />
        <span class="flex-1 text-left">{{ nt.label }}</span>
        <Icon
          :name="activeNodeTypes.has(nt.type) ? 'lucide:eye' : 'lucide:eye-off'"
          class="size-3.5 text-muted-foreground"
        />
      </button>
    </div>
  </div>
</template>

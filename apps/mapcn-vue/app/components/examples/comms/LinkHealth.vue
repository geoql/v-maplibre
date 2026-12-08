<script setup lang="ts">
  import type { CommsLinkHealthProps } from '~/types/defense-comms';

  const props = defineProps<CommsLinkHealthProps>();

  const linkHealth = computed(() => {
    if (props.links.length === 0)
      return { strong: 0, degraded: 0, weak: 0, down: 0 };
    const total = props.links.length;
    return {
      strong: Math.round(
        (props.links.filter((l) => l.status === 'strong').length / total) * 100,
      ),
      degraded: Math.round(
        (props.links.filter((l) => l.status === 'degraded').length / total) *
          100,
      ),
      weak: Math.round(
        (props.links.filter((l) => l.status === 'weak').length / total) * 100,
      ),
      down: Math.round(
        (props.links.filter((l) => l.status === 'down').length / total) * 100,
      ),
    };
  });
</script>

<template>
  <div class="rounded-lg border border-border bg-card p-3">
    <h3 class="mb-2 text-sm font-semibold">Link Health</h3>
    <div class="flex h-3 w-full overflow-hidden rounded-full">
      <div
        class="bg-success transition-all"
        :style="{ width: `${linkHealth.strong}%` }"
      />
      <div
        class="bg-warning transition-all"
        :style="{ width: `${linkHealth.degraded}%` }"
      />
      <div
        class="bg-warning transition-all"
        :style="{ width: `${linkHealth.weak}%` }"
      />
      <div
        class="bg-destructive transition-all"
        :style="{ width: `${linkHealth.down}%` }"
      />
    </div>
    <div class="mt-2 flex justify-between text-2xs text-muted-foreground">
      <span class="flex items-center gap-1">
        <span class="size-1.5 rounded-full bg-success" /> Strong
      </span>
      <span class="flex items-center gap-1">
        <span class="size-1.5 rounded-full bg-warning" /> Degraded
      </span>
      <span class="flex items-center gap-1">
        <span class="size-1.5 rounded-full bg-warning" /> Weak
      </span>
      <span class="flex items-center gap-1">
        <span class="size-1.5 rounded-full bg-destructive" /> Down
      </span>
    </div>
  </div>
</template>

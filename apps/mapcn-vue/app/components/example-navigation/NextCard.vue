<script setup lang="ts">
  import type { ExampleNavigationNextCardProps } from '~/types/examples';

  defineProps<ExampleNavigationNextCardProps>();
</script>

<template>
  <NuxtLink
    :to="example.href"
    :aria-label="`Next example: ${example.title}`"
    class="group relative flex flex-col items-end overflow-hidden rounded-xl border border-border/50 bg-card/50 p-5 text-right backdrop-blur-md transition-all duration-300 hover:border-primary/30 hover:bg-card/80 hover:shadow-lg hover:shadow-primary/5"
  >
    <div
      class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
    >
      <div
        class="absolute -inset-px rounded-xl bg-linear-to-b from-primary/10 via-transparent to-transparent"
      ></div>
    </div>
    <div class="relative mb-3 flex items-center gap-2">
      <span class="text-xs text-muted-foreground">Next</span>
      <Icon
        name="lucide:arrow-right"
        class="size-4 text-muted-foreground transition-all duration-300 group-hover:translate-x-1 group-hover:text-primary"
      />
    </div>
    <div class="relative flex items-center gap-3">
      <span
        class="font-medium transition-colors duration-300 group-hover:text-primary"
        >{{ example.title }}</span
      >
      <div
        class="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-muted/50 transition-all duration-300 group-hover:border-primary/30 group-hover:bg-primary/10"
      >
        <Icon
          :name="example.icon"
          class="size-4 text-muted-foreground transition-colors duration-300 group-hover:text-primary"
        />
      </div>
    </div>
  </NuxtLink>
</template>

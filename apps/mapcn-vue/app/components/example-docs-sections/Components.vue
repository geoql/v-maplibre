<script setup lang="ts">
  import type { ExampleDocsSectionsComponentsProps } from '~/types/examples';
  import { DOCS_URL } from '~/composables/use-example-docs-sections';

  defineProps<ExampleDocsSectionsComponentsProps>();
</script>

<template>
  <details class="group border-t border-border">
    <summary
      class="-mx-2 flex cursor-pointer list-none items-center justify-between gap-3 rounded-md px-2 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <h2 class="text-sm font-bold tracking-tight text-foreground">
        Components
        <span
          class="ml-1 font-mono text-2xs font-medium tabular-nums text-muted-foreground"
        >
          {{ components.length }}
        </span>
      </h2>
      <Icon
        name="lucide:chevron-down"
        class="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
      />
    </summary>

    <ul class="mb-4 divide-y divide-border rounded-lg border border-border">
      <li
        v-for="component in components"
        :key="component.name"
        class="flex items-baseline justify-between gap-3 px-3 py-2"
      >
        <code class="font-mono text-xs text-foreground">
          &lt;{{ component.name }} /&gt;
        </code>
        <span class="truncate font-mono text-2xs text-muted-foreground">
          {{ component.from }}
        </span>
      </li>
    </ul>
    <a
      :href="DOCS_URL"
      target="_blank"
      rel="noopener"
      class="mb-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
    >
      Props and events in the API reference
      <Icon name="lucide:arrow-up-right" class="size-3" />
    </a>
  </details>
</template>

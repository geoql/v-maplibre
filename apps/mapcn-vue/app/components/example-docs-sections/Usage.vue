<script setup lang="ts">
  import type {
    ExampleDocsSectionsUsageEmits,
    ExampleDocsSectionsUsageProps,
  } from '~/types/examples';

  defineProps<ExampleDocsSectionsUsageProps>();
  const emit = defineEmits<ExampleDocsSectionsUsageEmits>();
</script>

<template>
  <details open class="group border-t border-border">
    <summary
      class="-mx-2 flex cursor-pointer list-none items-center justify-between gap-3 rounded-md px-2 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <h2 class="text-sm font-bold tracking-tight text-foreground">Usage</h2>
      <Icon
        name="lucide:chevron-down"
        class="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
      />
    </summary>

    <div
      role="region"
      aria-label="Example source code"
      class="relative mb-4 overflow-hidden rounded-lg border border-border"
    >
      <button
        type="button"
        class="absolute top-2 right-2 z-10 grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        :aria-label="copied ? 'Copied' : 'Copy code'"
        @click="emit('copy')"
      >
        <Icon
          :name="copied ? 'lucide:check' : 'lucide:copy'"
          class="size-3.5"
        />
      </button>
      <div
        v-if="highlightedHtml"
        :class="[
          'shiki-wrapper shiki-flush overflow-auto text-sm',
          size === 'lg' ? 'max-h-code-lg' : 'max-h-code-sm',
        ]"
        v-html="highlightedHtml"
      ></div>
      <!-- Plain source until Shiki loads, and on the server for crawlers. -->
      <pre
        v-else
        :class="[
          'overflow-auto p-4 font-mono text-xs/relaxed text-foreground',
          size === 'lg' ? 'max-h-code-lg' : 'max-h-code-sm',
        ]"
      ><code>{{ code }}</code></pre>
    </div>
  </details>
</template>

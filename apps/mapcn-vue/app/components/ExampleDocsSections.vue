<script setup lang="ts">
  import type { ExampleDocsSectionsProps } from '~/types/examples';

  const props = withDefaults(defineProps<ExampleDocsSectionsProps>(), {
    size: 'lg',
  });

  const components = useExampleComponents(() => props.code);
  const { copied, copyCode } = useExampleDocsSections(() => props.code);
</script>

<template>
  <div class="not-prose">
    <!-- Usage is what people open first, so it starts expanded. Native
      <details> keeps every section in the server-rendered HTML. -->
    <ExampleDocsSectionsUsage
      :code="code"
      :highlighted-html="highlightedHtml"
      :size="size"
      :copied="copied"
      @copy="copyCode"
    />
    <ExampleDocsSectionsComponents
      v-if="components.length"
      :components="components"
    />
  </div>
</template>

<style scoped>
  /* `list-none` hides the disclosure triangle everywhere except Safari, which
     draws it through this pseudo-element instead of `display: list-item`. */
  :deep(summary)::-webkit-details-marker {
    display: none;
  }
</style>

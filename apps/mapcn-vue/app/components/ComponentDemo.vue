<script setup lang="ts">
  import { cn } from '#shell/lib/utils';
  import type { ComponentDemoProps } from '~/types/components';

  const props = withDefaults(defineProps<ComponentDemoProps>(), {
    class: '',
    fullWidth: false,
  });

  const { isPreview, dedentedCode, highlightedHtml } = useComponentDemo(props);
</script>

<template>
  <div v-if="isPreview" class="relative size-full overflow-hidden">
    <slot></slot>
  </div>
  <div v-else class="flex h-dvh flex-col overflow-hidden lg:flex-row">
    <!-- Left panel: docs/code (desktop only — mobile uses MapInfoSheet) -->
    <ComponentDemoDocsPanel
      :title="title"
      :description="description"
      :registry="registry"
      :code="dedentedCode"
      :highlighted-html="highlightedHtml"
    />

    <!-- Right column: the API pass notice sits above the live preview, outside
      role="img" (its children are presentational: a status inside is silent). -->
    <div
      class="order-first flex h-dvh flex-col overflow-hidden lg:order-last lg:w-2/3"
    >
      <ExamplesApiPassNotice />
      <!-- Right panel: live preview -->
      <div
        role="img"
        :aria-label="
          title ? `Interactive map demo: ${title}` : 'Interactive map demo'
        "
        :class="
          cn(
            'relative flex min-h-0 flex-1 flex-col overflow-hidden bg-muted/30 dark:bg-background',
            props.class,
          )
        "
      >
        <!-- Map column: fills remaining vertical space above the peek-bar on mobile;
        on desktop fills full height since MapInfoSheet is md:hidden. -->
        <div class="relative min-h-0 flex-1 overflow-hidden">
          <ExamplesFpsMeter />
          <slot></slot>
        </div>

        <!-- Mobile info peek-bar (Apple/Google Maps pattern). Hidden on desktop.
        Lives as a sibling of the map column so it doesn't overlay map controls. -->
        <MapInfoSheet :title="title">
          <NuxtLink
            to="/examples"
            class="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon name="lucide:arrow-left" class="size-3" />
            Back to Examples
          </NuxtLink>

          <p
            v-if="description"
            class="mb-4 text-sm/relaxed text-muted-foreground"
          >
            {{ description }}
          </p>

          <PackageManagerTabs
            v-if="registry"
            :registry="registry"
            class="mb-4"
          />

          <ExampleDocsSections
            v-if="code"
            :code="dedentedCode"
            :highlighted-html="highlightedHtml"
            size="sm"
          />

          <div class="mt-6 border-t border-border pt-4">
            <ExampleNavigation />
          </div>
        </MapInfoSheet>
      </div>
    </div>
  </div>
</template>

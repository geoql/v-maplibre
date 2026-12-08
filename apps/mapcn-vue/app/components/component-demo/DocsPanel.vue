<script setup lang="ts">
  import type { ComponentDemoDocsPanelProps } from '~/types/components';

  defineProps<ComponentDemoDocsPanelProps>();
</script>

<template>
  <div
    class="relative order-last hidden flex-1 flex-col lg:order-first lg:flex lg:w-1/3 lg:max-w-1/3"
  >
    <!-- Scrollable content -->
    <div
      class="gradient-fade-both hide-scrollbar flex-1 overflow-y-auto p-4 lg:p-10 lg:pt-20"
    >
      <!-- Breadcrumb -->
      <NuxtLink
        to="/examples"
        class="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground lg:mb-6"
      >
        <Icon name="lucide:arrow-left" class="size-3" />
        Examples
      </NuxtLink>

      <!-- Title -->
      <h1
        v-if="title"
        class="mb-1.5 text-xl font-extrabold leading-tight tracking-tight text-foreground lg:mb-2 lg:text-3xl"
      >
        {{ title }}
      </h1>

      <!-- Description -->
      <p
        v-if="description"
        class="mb-4 text-sm/relaxed text-muted-foreground lg:mb-8"
      >
        {{ description }}
      </p>

      <!-- Install command -->
      <PackageManagerTabs v-if="registry" :registry="registry" class="mb-6" />

      <!-- Usage (open) + components, as collapsible sections -->
      <ExampleDocsSections
        v-if="code"
        :code="code"
        :highlighted-html="highlightedHtml"
      />
    </div>

    <!-- Sticky footer -->
    <div class="shrink-0 px-6 pb-4 pt-2 lg:px-10">
      <ExampleNavigation />
    </div>
  </div>
</template>

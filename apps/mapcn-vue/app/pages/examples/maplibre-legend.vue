<script setup lang="ts">
  usePageGeo({
    title: 'Interactive Legend - mapcn-vue Examples',
    description:
      'Interactive legend with click-to-filter functionality for MapLibre layers.',
  });

  defineOgImage('SiteDoc', {
    title: 'Interactive Legend',
    description:
      'Interactive legend with click-to-filter functionality for MapLibre layers.',
    category: 'MapLibre',
  });

  const {
    isLoading,
    isTabActive,
    tabProps,
    tabHandlers,
    categoryProps,
    categoryHandlers,
    gradientProps,
    gradientHandlers,
    sizeProps,
    sizeHandlers,
    codeExample,
  } = useLegendExample();
</script>

<template>
  <ComponentDemo
    title="Interactive Legend"
    description="VControlLegend supports category, gradient, and size legend types. Category legends support click-to-filter functionality."
    :code="codeExample"
    full-width
    registry="map-layers"
    class="h-full"
  >
    <div class="relative size-full overflow-hidden">
      <ExamplesLegendTabSwitcher v-bind="tabProps" v-on="tabHandlers" />

      <ClientOnly>
        <template v-if="isLoading && !isTabActive('size')">
          <div class="flex h-full items-center justify-center bg-muted">
            <div class="text-center">
              <Icon
                name="lucide:loader-2"
                class="mx-auto size-8 animate-spin text-muted-foreground"
              />
              <p class="mt-2 text-sm text-muted-foreground">
                Loading US states data...
              </p>
            </div>
          </div>
        </template>

        <!-- CATEGORY LEGEND -->
        <ExamplesLegendCategoryView
          v-else-if="categoryProps"
          v-bind="categoryProps"
          v-on="categoryHandlers"
        />

        <!-- GRADIENT LEGEND -->
        <ExamplesLegendGradientView
          v-else-if="gradientProps"
          v-bind="gradientProps"
          v-on="gradientHandlers"
        />

        <!-- SIZE LEGEND -->
        <ExamplesLegendSizeView
          v-else-if="sizeProps"
          v-bind="sizeProps"
          v-on="sizeHandlers"
        />

        <template #fallback>
          <div class="flex h-full items-center justify-center bg-muted">
            <Icon
              name="lucide:loader-2"
              class="size-8 animate-spin text-muted-foreground"
            />
          </div>
        </template>
      </ClientOnly>
    </div>
  </ComponentDemo>
</template>

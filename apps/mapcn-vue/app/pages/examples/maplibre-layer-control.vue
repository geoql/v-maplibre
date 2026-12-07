<script setup lang="ts">
  usePageGeo({
    title: 'Layer Control - mapcn-vue Examples',
    description:
      'Toggle layer visibility and opacity with VControlLayer for both MapLibre and deck.gl layers.',
  });

  defineOgImage('SiteDoc', {
    title: 'Layer Control',
    description:
      'Toggle layer visibility and opacity with VControlLayer for both MapLibre and deck.gl layers.',
    category: 'MapLibre',
  });

  const {
    isLoading,
    isTabActive,
    tabProps,
    tabHandlers,
    maplibreProps,
    maplibreHandlers,
    deckglProps,
    deckglHandlers,
    groupProps,
    groupHandlers,
    featuresProps,
    codeExample,
  } = useLayerControlExample();
</script>

<template>
  <ComponentDemo
    title="Layer Control"
    description="Toggle layer visibility and adjust opacity with VControlLayer. Works with both MapLibre native layers and deck.gl layers."
    :code="codeExample"
    full-width
    registry="map-layers"
    class="h-full"
  >
    <div class="size-full min-w-0">
      <div class="relative size-full overflow-hidden">
        <ExamplesLayerControlTabSwitcher v-bind="tabProps" v-on="tabHandlers" />
        <ClientOnly>
          <template
            v-if="
              isLoading && (isTabActive('maplibre') || isTabActive('group'))
            "
          >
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

          <ExamplesLayerControlMaplibreView
            v-else-if="maplibreProps"
            v-bind="maplibreProps"
            v-on="maplibreHandlers"
          />

          <ExamplesLayerControlDeckglView
            v-else-if="isTabActive('deckgl')"
            v-bind="deckglProps"
            v-on="deckglHandlers"
          />

          <ExamplesLayerControlGroupView
            v-else-if="groupProps"
            v-bind="groupProps"
            v-on="groupHandlers"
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

      <ExamplesLayerControlFeaturesPanel v-bind="featuresProps" />
    </div>
  </ComponentDemo>
</template>

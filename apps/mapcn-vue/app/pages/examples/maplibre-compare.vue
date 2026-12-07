<script setup lang="ts">
  import type { Orientation } from '~/types/compare';

  usePageGeo({
    title: 'Map Compare - mapcn-vue Examples',
    description:
      'Swipe-style map comparison control with vertical and horizontal orientation.',
  });

  defineOgImage('SiteDoc', {
    title: 'Map Compare',
    description:
      'Swipe-style map comparison control with vertical and horizontal orientation.',
    category: 'MapLibre',
  });

  const { orientation, orientations, getOrientationClass, codeExample } =
    useMaplibreCompareExample();
</script>

<template>
  <ComponentDemo
    title="Map Compare"
    description="Swipe-style map comparison using @geoql/maplibre-gl-compare. Drag the slider to compare light and dark map styles side by side."
    :code="codeExample"
    registry="map-layers"
    full-width
    class="h-full"
  >
    <div class="relative size-full min-w-0 overflow-hidden">
      <ClientOnly>
        <ExamplesCompareDemo :orientation="orientation" />
        <template #fallback>
          <div class="flex h-full items-center justify-center bg-muted">
            <Icon
              name="lucide:loader-2"
              class="size-8 animate-spin text-muted-foreground"
            />
          </div>
        </template>
      </ClientOnly>
      <MapPanel title="Orientation" panel-width="w-auto">
        <div class="flex gap-2">
          <button
            v-for="opt in orientations"
            :key="opt"
            class="rounded-md border px-3 py-1.5 text-sm transition-colors"
            :class="getOrientationClass(opt)"
            @click="orientation = opt"
          >
            <Icon
              :name="
                opt === 'vertical'
                  ? 'lucide:split-square-horizontal'
                  : 'lucide:split-square-vertical'
              "
              class="mr-1 inline-block size-3.5"
            />
            {{ opt.charAt(0).toUpperCase() + opt.slice(1) }}
          </button>
        </div>
      </MapPanel>
    </div>
  </ComponentDemo>
</template>

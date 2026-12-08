<script setup lang="ts">
  usePageGeo({
    title: 'mapcn-vue - Beautiful maps for Vue',
    description:
      'Beautiful map components for Vue. Built on @geoql/v-maplibre, styled with Tailwind CSS, works with shadcn-vue.',
  });
  useSeoMeta({
    title: 'mapcn-vue - Beautiful maps for Vue',
    description:
      'Beautiful map components for Vue. Built on @geoql/v-maplibre, styled with Tailwind CSS, works with shadcn-vue.',
    ogTitle: 'mapcn-vue - Beautiful maps for Vue',
    ogDescription:
      'Beautiful map components for Vue. Built on @geoql/v-maplibre, styled with Tailwind CSS, works with shadcn-vue.',
    ogType: 'website',
    ogSiteName: 'mapcn-vue',
    twitterCard: 'summary_large_image',
    twitterTitle: 'mapcn-vue - Beautiful maps for Vue',
    twitterDescription:
      'Beautiful map components for Vue. Built on @geoql/v-maplibre, styled with Tailwind CSS, works with shadcn-vue.',
  });

  defineOgImage('SiteDoc', {
    title: 'Beautiful maps, made simple.',
    description:
      'Map components for Vue. Built on MapLibre, styled with Tailwind CSS.',
  });

  const { introProps, introHandlers } = useHomePage();
</script>

<template>
  <div class="hide-scrollbar min-h-dvh overflow-y-auto">
    <!-- Hero — asymmetric 8/4 grid, viewport-filling, CTA above fold -->
    <section
      class="relative grid min-h-dvh grid-cols-1 border-b border-border/60 lg:grid-cols-split-8-4"
    >
      <div
        class="flex flex-col justify-between px-6 pt-16 pb-12 md:px-12 md:pt-24 lg:px-16 lg:pb-16"
      >
        <HomeHeroIntro v-bind="introProps" v-on="introHandlers" />

        <!-- Hero metric row — tabular numerals, mono labels -->
        <HomeHeroMetrics />
      </div>

      <!-- Right panel — live MapLibre instance (distinctive moment: real map, not mockup) -->
      <HomeHeroMap />
    </section>

    <!-- Demo cards (kept as a secondary section, with mono labels, NOT a duplicate hero) -->
    <HomeDemos />

    <!-- Features -->
    <HomeFeatures />

    <!-- Get Started -->
    <HomeGetStarted />
  </div>
</template>

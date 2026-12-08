<script setup lang="ts">
  const faqEntries = useFaqEntries();

  usePageGeo({
    title: 'FAQ: mapcn-vue',
    description:
      'Frequently asked questions about mapcn-vue: installation, peer dependencies, deck.gl vs MapLibre layers, the shadcn-vue registry, Cloudflare Pages support, contributing, and how it relates to @geoql/v-maplibre.',
  });

  useSchemaOrg([
    defineWebPage({ '@type': 'FAQPage' }),
    ...faqEntries.map((entry) =>
      defineQuestion({
        name: entry.question,
        acceptedAnswer: entry.answer,
      }),
    ),
  ]);

  defineOgImage('SiteDoc', {
    title: 'Frequently Asked Questions',
    description:
      'Answers to the questions developers ask most often about mapcn-vue.',
  });

  const { data: page } = await useAsyncData('faq-page', () =>
    queryCollection('faq').path('/faq').first(),
  );
</script>

<template>
  <div class="relative min-h-dvh">
    <div class="fixed inset-0 -z-10">
      <div class="absolute inset-0 bg-background"></div>
      <div class="absolute inset-0 bg-grid opacity-30"></div>
    </div>

    <div class="container max-w-screen-2xl py-10">
      <main id="main-content" class="min-w-0 flex-1" tabindex="-1">
        <div class="mx-auto max-w-3xl">
          <!-- Header -->
          <div class="mb-12 border-b border-border pb-8">
            <div
              class="mb-4 inline-flex items-center gap-2 font-mono text-caption tracking-caps text-primary uppercase"
            >
              <Icon name="lucide:help-circle" class="size-3" />
              <span>Support</span>
            </div>

            <h1
              class="text-3xl font-extrabold tracking-snug text-foreground sm:text-4xl md:text-5xl"
            >
              {{ page?.title ?? 'Frequently Asked Questions' }}
            </h1>
            <p
              v-if="page?.description"
              class="mt-4 max-w-measure-lg text-lg/relaxed text-muted-foreground"
            >
              {{ page.description }}
            </p>
          </div>

          <!-- Rendered FAQ content -->
          <div class="prose dark:prose-invert max-w-none">
            <ContentRenderer v-if="page" :value="page" />
          </div>

          <!-- Footer / contribute -->
          <div
            class="mt-12 flex items-center justify-between gap-2 border-t border-border pt-6 font-mono text-caption tracking-caps-sm text-muted-foreground uppercase"
          >
            <a
              href="https://github.com/geoql/v-maplibre/edit/main/apps/mapcn-vue/content/faq.md"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 hover:text-foreground"
            >
              <Icon name="lucide:pencil" class="size-3" />
              Edit this page
            </a>
            <a
              href="https://github.com/geoql/v-maplibre/issues/new?labels=documentation"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 hover:text-foreground"
            >
              <Icon name="lucide:circle-dot" class="size-3" />
              Report issue
            </a>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

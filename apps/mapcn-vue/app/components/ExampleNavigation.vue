<script setup lang="ts">
  import { Separator } from '#shell/components/ui/separator';

  import type { Example } from '~/types/examples';

  const route = useRoute();
  const { categories } = useExamplesData();

  /**
   * Flatten categories.examples then dedupe by href, keeping the LAST
   * occurrence. The `featured` category at the top re-surfaces curated
   * examples that also live in their canonical category later in the
   * list — without dedup, prev/next on those pages traverses the
   * `featured` neighbours instead of the categorical ones the user
   * navigated in from.
   *
   * Forward-pass collect lastSeenIndex per href, then forward-pass
   * filter to keep only the entry at that index. This is the simplest
   * deterministic dedup-keep-last that preserves the original order.
   */
  const allExamples = computed<Example[]>(() => {
    const flat: Example[] = categories.flatMap((cat) => cat.examples);
    const lastSeen = new Map<string, number>();
    flat.forEach((ex, i) => lastSeen.set(ex.href, i));
    return flat.filter((ex, i) => lastSeen.get(ex.href) === i);
  });

  // Cloudflare Pages canonicalises example URLs with a trailing slash
  // (`/examples/foo/`) but example hrefs in useExamplesData are stored
  // without one (`/examples/foo`). Normalise both sides before matching
  // so prev/next isn't off-by-one after SSR -> client hydration on prod.
  const normalisePath = (p: string) => p.replace(/\/$/, '');
  const currentIndex = computed(() => {
    const here = normalisePath(route.path);
    return allExamples.value.findIndex((ex) => normalisePath(ex.href) === here);
  });

  // When currentIndex is -1 (route not found in list), return null for both
  // — never fall back to index 0 ("Next: AC Transit Live" was the previous bug).
  const prevExample = computed(() =>
    currentIndex.value > 0 ? allExamples.value[currentIndex.value - 1] : null,
  );

  const nextExample = computed(() => {
    const i = currentIndex.value;
    if (i < 0 || i >= allExamples.value.length - 1) return null;
    return allExamples.value[i + 1];
  });

  const editUrl = computed(() => {
    const filename = route.path.split('/').pop();
    return `https://github.com/geoql/v-maplibre/edit/main/apps/mapcn-vue/app/pages/examples/${filename}.vue`;
  });

  const issueUrl =
    'https://github.com/geoql/v-maplibre/issues/new?labels=examples';
</script>

<template>
  <div>
    <!-- Edit & Report Links -->
    <div class="flex items-center justify-center gap-2 text-sm">
      <Separator class="flex-1 bg-border/50" />
      <a
        :href="editUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-card/50 px-3 py-1.5 text-muted-foreground backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
      >
        <Icon name="lucide:pencil" class="size-3.5" />
        Edit
      </a>
      <a
        :href="issueUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-card/50 px-3 py-1.5 text-muted-foreground backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
      >
        <Icon name="lucide:circle-dot" class="size-3.5" />
        Report
      </a>
      <Separator class="flex-1 bg-border/50" />
    </div>

    <!-- Prev/Next Navigation -->
    <div class="mt-4 grid grid-cols-2 gap-4">
      <ExampleNavigationPrevCard v-if="prevExample" :example="prevExample" />
      <div v-else></div>

      <ExampleNavigationNextCard v-if="nextExample" :example="nextExample" />
    </div>
  </div>
</template>

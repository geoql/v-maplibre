<script setup lang="ts">
  import type { ExampleSectionProps } from '~/types/examples';

  const props = defineProps<ExampleSectionProps>();

  const { categorySlug, grouped, subsectionId, copyAnchor } =
    useExamplesIndexSection(() => props.category);
</script>

<template>
  <section :id="categorySlug" class="scroll-mt-24">
    <div class="group/heading mb-8 flex items-center gap-4">
      <div
        class="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-muted/30"
      >
        <Icon :name="category.icon" class="size-5 text-primary" />
      </div>

      <div class="flex-1">
        <h2
          class="flex items-center gap-2 text-xl font-semibold tracking-tight"
        >
          <a
            :href="`#${categorySlug}`"
            class="hover:underline"
            @click.prevent="copyAnchor(categorySlug)"
          >
            {{ category.title }}
          </a>
          <button
            :aria-label="`Copy link to ${category.title}`"
            class="opacity-0 transition-opacity group-hover/heading:opacity-100 focus-visible:opacity-100"
            @click="copyAnchor(categorySlug)"
          >
            <Icon
              name="lucide:link"
              class="size-3.5 text-muted-foreground hover:text-foreground"
            />
          </button>
        </h2>
        <p class="text-sm text-muted-foreground">
          {{ category.description }}
        </p>
      </div>

      <div
        class="hidden rounded-full border border-border/50 bg-muted/30 px-3 py-1 text-xs text-muted-foreground md:block"
      >
        {{ category.examples.length }} examples
      </div>
    </div>

    <div class="space-y-10">
      <div
        v-for="group in grouped"
        :id="group.label ? subsectionId(group.label) : undefined"
        :key="group.label ?? '__flat__'"
        class="scroll-mt-24"
      >
        <div v-if="group.label" class="group/sub mb-4 flex items-center gap-3">
          <a
            :href="`#${subsectionId(group.label)}`"
            class="flex items-center gap-2 font-mono text-caption font-medium tracking-caps text-muted-foreground uppercase hover:text-foreground"
            @click.prevent="copyAnchor(subsectionId(group.label))"
          >
            {{ group.label }}
            <Icon
              name="lucide:link"
              class="size-3 opacity-0 transition-opacity group-hover/sub:opacity-100 focus-visible:opacity-100"
            />
          </a>
          <span
            class="h-px flex-1 bg-gradient-to-r from-border/60 via-border/20 to-transparent"
          />
          <span
            class="rounded-sm border border-border/50 bg-muted/30 px-1.5 py-0.5 font-mono text-2xs tabular-nums text-muted-foreground"
          >
            {{ group.examples.length }}
          </span>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ExamplesIndexCard
            v-for="example in group.examples"
            :key="example.href"
            :example="example"
          />
        </div>
      </div>
    </div>
  </section>
</template>

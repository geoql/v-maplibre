<script setup lang="ts">
  import type { HomeHeroIntroEmits, HomeHeroIntroProps } from '~/types/home';

  defineProps<HomeHeroIntroProps>();
  const emit = defineEmits<HomeHeroIntroEmits>();
</script>

<template>
  <div>
    <div
      class="mb-8 inline-flex items-center gap-3 font-mono text-caption tracking-caps text-primary uppercase"
    >
      <span class="relative flex size-1.5">
        <span
          class="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60"
        ></span>
        <span
          class="relative inline-flex size-1.5 rounded-full bg-primary"
        ></span>
      </span>
      <span>
        v{{ version }} — released
        <NuxtTime
          :datetime="releasedAt"
          relative
          numeric="auto"
          relative-style="long"
          :title="releasedAtTitle"
        />
      </span>
    </div>

    <h1
      class="text-5xl leading-display font-extrabold tracking-display-tight text-foreground sm:text-6xl md:text-7xl lg:text-display"
    >
      Maps for Vue.<br />
      <span class="text-muted-foreground">Without the boilerplate.</span>
    </h1>

    <p
      class="mt-8 max-w-measure-sm text-base leading-copy text-muted-foreground md:text-lg"
    >
      Production map components built on
      <a
        href="https://maplibre.org"
        class="font-medium text-foreground underline-offset-4 hover:underline"
        >MapLibre&nbsp;GL</a
      >
      and
      <a
        href="https://deck.gl"
        class="font-medium text-foreground underline-offset-4 hover:underline"
        >deck.gl</a
      >. Tokenized with Tailwind v4. Shipped via shadcn-vue. Typed end-to-end.
      One command. Zero config.
    </p>

    <div class="mt-10 flex flex-wrap items-center gap-3">
      <NuxtLink
        to="/docs/introduction"
        class="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-filter hover:brightness-110"
      >
        Read the docs
        <Icon name="lucide:arrow-right" class="size-4" />
      </NuxtLink>
      <NuxtLink
        to="/examples"
        class="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-transparent px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
      >
        Browse examples
      </NuxtLink>
    </div>

    <button
      class="mt-8 inline-flex max-w-full items-center gap-3 rounded-md border border-border bg-card px-4 py-3 font-mono text-xs transition-colors hover:bg-muted sm:text-note"
      @click="emit('copy')"
    >
      <span class="text-primary">$</span>
      <code class="truncate text-foreground"
        >npx shadcn-vue@latest add https://mapcn-vue.geoql.in/r/map</code
      >
      <span
        class="ml-auto inline-flex items-center gap-1 font-mono text-2xs tracking-caps-xs text-muted-foreground uppercase"
      >
        <Icon
          :name="copied ? 'lucide:check' : 'lucide:copy'"
          class="size-3.5"
          :class="copied ? 'text-success' : ''"
        />
        {{ copied ? 'copied' : 'copy' }}
      </span>
    </button>
  </div>
</template>

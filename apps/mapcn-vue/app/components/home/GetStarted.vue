<template>
  <section class="px-6 py-16 md:px-12 md:py-20 lg:px-16">
    <div class="mx-auto max-w-6xl">
      <div class="mb-12 flex items-baseline justify-between">
        <h2
          class="max-w-headline text-2xl font-extrabold tracking-tight text-foreground md:text-3xl"
        >
          Get started in seconds
        </h2>
        <span
          class="font-mono text-caption tracking-caps text-muted-foreground uppercase"
        >
          / 04 — Install
        </span>
      </div>
      <div class="grid grid-cols-1 items-end gap-8 md:grid-cols-split-5-7">
        <p class="text-base text-muted-foreground md:text-lg">
          Add map components to your project with the shadcn-vue CLI. They land
          in your repo, typed end-to-end. Yours to own.
        </p>
        <div
          class="overflow-hidden rounded-md border border-border bg-card text-left"
        >
          <div
            class="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5"
          >
            <div
              class="size-2.5 rounded-full bg-destructive/70"
              aria-hidden="true"
            ></div>
            <div
              class="size-2.5 rounded-full bg-warning/70"
              aria-hidden="true"
            ></div>
            <div
              class="size-2.5 rounded-full bg-success/70"
              aria-hidden="true"
            ></div>
            <span
              class="ml-2 font-mono text-2xs tracking-caps-sm text-muted-foreground uppercase"
              >Terminal</span
            >
          </div>
          <div class="overflow-x-auto p-5">
            <code class="font-mono text-sm whitespace-nowrap text-foreground">
              <span class="text-primary">$</span> npx shadcn-vue@latest add
              https://mapcn-vue.geoql.in/r/map
            </code>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

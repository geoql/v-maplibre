<template>
  <section class="border-b border-border/60 px-6 py-16 md:px-12 lg:px-16">
    <div class="mx-auto max-w-6xl">
      <div class="mb-8 flex items-baseline justify-between">
        <h2
          class="text-2xl font-extrabold tracking-tight text-foreground md:text-3xl"
        >
          Live demos
        </h2>
        <span
          class="font-mono text-caption tracking-caps text-muted-foreground uppercase"
        >
          / 02 — Production patterns
        </span>
      </div>
      <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          class="relative aspect-video overflow-hidden rounded-md border border-border bg-muted md:col-span-2"
        >
          <ClientOnly>
            <LazyActiveUsersDemo />
            <template #fallback>
              <div
                class="flex size-full items-center justify-center text-muted-foreground"
              >
                <Icon name="lucide:loader-2" class="size-6 animate-spin" />
              </div>
            </template>
          </ClientOnly>
          <div
            class="absolute top-3 left-3 z-10 rounded-sm border border-border bg-background/85 p-3 backdrop-blur-sm"
          >
            <div
              class="mb-1 font-mono text-2xs tracking-caps-sm text-muted-foreground uppercase"
            >
              Active Users — VLayerDeckglScatterplot
            </div>
            <div
              class="font-mono text-2xl font-medium tabular-nums tracking-tight text-foreground"
            >
              2,847
            </div>
            <div class="mt-1 flex items-center gap-1">
              <Icon name="lucide:trending-up" class="size-3 text-success" />
              <span class="font-mono text-xs tabular-nums text-success"
                >+12.5%</span
              >
            </div>
          </div>
        </div>

        <div
          class="relative aspect-4/3 overflow-hidden rounded-md border border-border bg-muted"
        >
          <div
            class="absolute top-3 left-3 z-10 rounded-sm border border-border bg-background/85 px-2 py-1 font-mono text-2xs tracking-caps-sm text-muted-foreground uppercase backdrop-blur-sm"
          >
            Global Delivery — VLayerDeckglArc
          </div>
          <ClientOnly>
            <LazyDeliveryDemo />
            <template #fallback>
              <div
                class="flex size-full items-center justify-center text-muted-foreground"
              >
                <Icon name="lucide:loader-2" class="size-6 animate-spin" />
              </div>
            </template>
          </ClientOnly>
        </div>

        <div
          class="relative aspect-4/3 overflow-hidden rounded-md border border-border bg-muted"
        >
          <div
            class="absolute top-3 left-3 z-10 rounded-sm border border-border bg-background/85 px-2 py-1 font-mono text-2xs tracking-caps-sm text-muted-foreground uppercase backdrop-blur-sm"
          >
            Trips — VLayerDeckglTrips
          </div>
          <ClientOnly>
            <LazyTripsDemo />
            <template #fallback>
              <div
                class="flex size-full items-center justify-center text-muted-foreground"
              >
                <Icon name="lucide:loader-2" class="size-6 animate-spin" />
              </div>
            </template>
          </ClientOnly>
        </div>
      </div>
    </div>
  </section>
</template>

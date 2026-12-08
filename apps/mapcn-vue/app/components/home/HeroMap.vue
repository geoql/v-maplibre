<template>
  <aside
    class="relative flex flex-col gap-4 border-t border-border/60 bg-card px-6 py-8 lg:border-t-0 lg:border-l lg:p-6"
  >
    <div class="font-mono text-xs tabular-nums text-muted-foreground">
      <div>
        VIEW
        <span class="font-medium text-foreground">37.7749° N, 122.4194° W</span>
      </div>
      <div class="mt-1">
        ZOOM <span class="font-medium text-foreground">11.4</span> · BEARING
        <span class="font-medium text-foreground">0°</span> · PITCH
        <span class="font-medium text-foreground">0°</span>
      </div>
    </div>

    <div
      class="relative flex-1 min-h-80 overflow-hidden rounded-md border border-border bg-muted"
    >
      <ClientOnly>
        <LazyMapDemo
          :center="[-122.4194, 37.7749]"
          :zoom="11.4"
          :show-scale="true"
        />
        <template #fallback>
          <div
            class="flex size-full items-center justify-center text-muted-foreground"
          >
            <Icon name="lucide:loader-2" class="size-6 animate-spin" />
          </div>
        </template>
      </ClientOnly>
      <div
        class="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-2 rounded-sm border border-border bg-background/85 px-2.5 py-1.5 font-mono text-2xs tracking-caps-xs text-muted-foreground uppercase backdrop-blur-sm"
      >
        <span class="relative flex size-1.5">
          <span
            class="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60"
          ></span>
          <span
            class="relative inline-flex size-1.5 rounded-full bg-primary"
          ></span>
        </span>
        live ·
        <span class="font-medium text-primary">VMap component</span>
      </div>
    </div>

    <div
      class="flex justify-between font-mono text-2xs tracking-widest text-muted-foreground uppercase"
    >
      <span>@geoql/v-maplibre</span>
      <span class="text-foreground">{{ '<VMap />' }}</span>
    </div>
  </aside>
</template>

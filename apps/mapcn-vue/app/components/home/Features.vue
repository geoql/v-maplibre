<template>
  <section
    class="border-b border-border/60 px-6 py-16 md:px-12 md:py-20 lg:px-16"
  >
    <div class="mx-auto max-w-6xl">
      <div class="mb-12 flex items-baseline justify-between">
        <h2
          class="max-w-headline-lg text-2xl font-extrabold tracking-tight text-foreground md:text-3xl"
        >
          Everything you need for maps
        </h2>
        <span
          class="font-mono text-caption tracking-caps text-muted-foreground uppercase"
        >
          / 03 — Components
        </span>
      </div>

      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <HomeFeatureCard
          icon="lucide:map-pin"
          title="Core Components"
          description="Map, Markers, Popups, and Navigation Controls. Everything to get started."
        />
        <HomeFeatureCard
          icon="lucide:layers"
          title="MapLibre Layers"
          description="GeoJSON, Vector, Raster, Cluster, PMTiles, Image, Video, and Canvas layers."
        />
        <HomeFeatureCard
          icon="lucide:sparkles"
          title="deck.gl Layers"
          description="High-performance WebGL layers: Scatterplot, Arc, Heatmap, Hexagon, Trips, and more."
        />
        <HomeFeatureCard
          icon="lucide:palette"
          title="Theme Aware"
          description="Dark mode support out of the box with automatic basemap switching."
        />
        <HomeFeatureCard
          icon="lucide:copy"
          title="Copy & Paste"
          description="Add components to your project with a single CLI command. No complex setup."
        />
        <HomeFeatureCard
          icon="lucide:code-2"
          title="TypeScript First"
          description="Full TypeScript support with excellent IDE autocompletion and type safety."
        />
      </div>
    </div>
  </section>
</template>

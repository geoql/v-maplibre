# AGENTS.md - mapcn-vue Development Guide

> **For AI Coding Assistants (Claude Code, Cursor, Copilot, etc.)**
> This file helps AI agents understand the codebase architecture, conventions, and best practices for the mapcn-vue showcase site.

---

## Project Overview

**mapcn-vue** is the showcase and documentation site for the mapcn-vue component library. It demonstrates beautiful, theme-aware map components for Vue, built on @geoql/v-maplibre and styled with Tailwind CSS. The site also serves as a shadcn-vue compatible component registry.

### Key Capabilities

- **Component Showcase**: Interactive examples of 50+ map components (MapLibre native, deck.gl, LiDAR)
- **Registry API**: Serves shadcn-vue compatible components at `/r/[name]`
- **Documentation**: Markdown-based docs via @nuxt/content
- **Theme Support**: Full dark/light mode with system preference detection
- **Live Examples**: Interactive map demos with code snippets

---

## Skills Integration & Priority

This app uses **five** project-pinned skills from [`.agents/skills/`](../../.agents/skills/):

| Skill                                                                              | When to Load                                                                       |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [`mapcn-vue-design`](../../.agents/skills/mapcn-vue-design/SKILL.md)               | **Any visual work** — CSS, components, layouts, marketing surfaces, design assets  |
| [`nuxt-best-practices`](../../.agents/skills/nuxt-best-practices/SKILL.md)         | Nuxt patterns — data fetching, server routes, auto-imports, rendering modes        |
| [`nuxt-seo-best-practices`](../../.agents/skills/nuxt-seo-best-practices/SKILL.md) | SEO / OG images / Cloudflare — meta tags, dynamic OG images, Nitro config          |
| [`nuxt-geo-best-practices`](../../.agents/skills/nuxt-geo-best-practices/SKILL.md) | Generative-Engine Optimization — llms.txt, GPTBot/ClaudeBot, JSON-LD, AI citations |
| [`vue-best-practices`](../../.agents/skills/vue-best-practices/SKILL.md)           | Vue components / reactivity / Composition API                                      |

**Priority rule: This AGENTS.md ALWAYS takes precedence over generic skills when they conflict.**

### Known Conflicts (AGENTS.md wins)

| Skill Says                                                                     | AGENTS.md Says (Use This)                                                                                                                                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Use `useFetch` / `useAsyncData` for data fetching                              | Example pages use **direct `$fetch`** (or `useActransitData`-style composables) — these are demos, not production data loads, and SSR-streamed cache would obscure the demo intent                    |
| Use Pinia for global state                                                     | Use **`ref` + `useState`** — examples are self-contained, no need for cross-page state                                                                                                                |
| Use `provide / inject` for cross-component state                               | Use **`useState`** for global state, **`useColorMode`** for theme — SSR-safe, no provider wrapper                                                                                                     |
| Use generic `design-discipline` directions catalog                             | **Tech Utility direction is pinned** — see [`mapcn-vue-design`](../../.agents/skills/mapcn-vue-design/SKILL.md). No deviation without explicit user override.                                         |
| Generic Tailwind color utilities (`bg-blue-500`, `text-emerald-500`)           | **Forbidden.** Only semantic tokens (`bg-primary`, `text-success`, `text-warning`, `text-destructive`) defined in `main.css`                                                                          |
| `font-display`, `font-serif`, or any Inter / Space Grotesk / Plus Jakarta Sans | **Forbidden.** ONE family only — `Geist` (sans) + `Geist Mono` (mono)                                                                                                                                 |
| Standard `<input type="number">` / `<input type="range">` in example UIs       | Use **shadcn-vue `<Input>` + `<Slider>` + `<Label>`** — consistent with the rest of the app                                                                                                           |
| Place SEO config / OG image generation in any layout                           | Use **per-page `useSeoMeta()` + `defineOgImage()`** in each example page; OG images served by `apps/mapcn-vue/server/routes/__og-image__/`                                                            |
| Static `robots.txt` blocking AI bots                                           | **Allow** GPTBot / ClaudeBot / PerplexityBot / Google-Extended in `public/robots.txt` — see [`nuxt-geo-best-practices`](../../.agents/skills/nuxt-geo-best-practices/SKILL.md). We want AI citations. |
| Every example page wraps `<VMap>` with its own controls                        | **Every example must render `<VControlScale position="bottom-left" />`** (directly or via a child component) — non-negotiable map UX rule                                                             |
| Auto-position MapPanel in any corner                                           | **Top-right only** on mobile (`top-32 right-3`) — see `MapPanel.vue`. Bottom-left/bottom-right collides with Legend + scale bar.                                                                      |
| Bottom-sheet overlay on map (`absolute bottom-0` of map container)             | Bottom sheet must be a **flex sibling beneath the map**, not an absolute-positioned overlay — see `ComponentDemo.vue` for the pattern                                                                 |

### What Skills Add (Not in AGENTS.md)

The skills supplement this file with generic patterns not covered here:

- **`vue-best-practices`** — Reactivity (`ref` vs `reactive`, `toRefs`, `shallowRef`, `toRaw` for large data), performance (`v-once`, `v-memo`, `defineAsyncComponent`, `KeepAlive`), templates (`v-show` vs `v-if`, proper `:key` usage, avoid `v-if` + `v-for`), Composition-API patterns
- **`nuxt-best-practices`** — Server-route file layout, useFetch caching semantics, route grouping, transition handling, Nitro task scheduling
- **`nuxt-seo-best-practices`** — Satori font loading, OG image caching strategies, dynamic per-route `og:image` URL signing
- **`nuxt-geo-best-practices`** — `llms.txt` schema, citation-friendly content density rules, structured-data validation
- **`mapcn-vue-design`** — Full OKLch token contract, Distinctive Moment catalog, refusal protocol when a request conflicts with the pinned direction

---

## CRITICAL RULES - NEVER VIOLATE THESE

> **STOP AND READ BEFORE WRITING ANY CODE**
>
> These rules are **NON-NEGOTIABLE**. Violating them causes frustration and wasted time.

Hard bans specific to this app:

- **NO hand-rolled deck.gl in example components.** NEVER write `import('@deck.gl/layers')` / `let XLayerClass = null` / a `syncLayers()` function / `useDeckLayers()` + `updateLayer`/`removeLayer` / a per-frame `watch(() => props.currentTime, …)` inside an example `Layers.vue`. The library already ships declarative wrappers for every deck.gl layer (`VLayerDeckglScatterplot`, `VLayerDeckglTrips`, `VLayerDeckglPath`, `VLayerDeckglPolygon`, `VLayerDeckglHexagon`, `VLayerDeckglText`, `VLayerDeckglHeatmap`, … and the generic `VLayerDeckgl :layer` escape hatch). Each wrapper owns its own deck.gl import, lifecycle, and a single scoped `watch`. Compose them declaratively in the template and pass `:data` + accessor props. Reinventing this is the #1 cause of the "why are there so many watchers" performance disaster. See Rule #2.
- NO `.gradient-text` class (deleted from `main.css`)
- NO `bg-clip-text` headlines with `bg-gradient-to-*`
- NO `font-display` / `font-serif` Tailwind utilities — one family only (`Geist`)
- NO raw Tailwind color utilities: `bg-blue-*`, `text-emerald-*`, `bg-red-*`, etc. Use semantic tokens (`bg-primary`, `text-success`, `text-warning`, `text-destructive`).
- NO `rounded-2xl` or larger. Cap at `rounded-lg` (8px).
- NO drop shadows for elevation — borders only.
- NO centered-everything hero compositions. Use asymmetric 8/4 or 7/5 splits.

### Rule #1: NEVER Define Types/Interfaces Inline

**NEVER define `interface` or `type` inside:**

- Vue components (`.vue` files)
- Composables (`composables/**/*.ts`)
- API layer (`utils/api/**/*.ts`)
- Server utils (`server/utils/**/*.ts`)
- Server endpoints (`server/routes/**/*.ts`)

**ALWAYS place types in the correct dedicated directory:**

| Type Category         | Location        | Import Path   | Examples                                     |
| --------------------- | --------------- | ------------- | -------------------------------------------- |
| **Frontend UI types** | `app/types/`    | `~/types/...` | Form state, component props, map layer types |
| **Server-only types** | `server/types/` | Internal      | API response types, middleware context       |

```typescript
// WRONG - Types in components
// app/pages/examples/maplibre-route.vue
interface RoutePoint {  // NO! Types don't belong in components!
  lat: number;
  lng: number;
}

// WRONG - Types in composables
// app/composables/use-map-state.ts
export interface MapState { ... }  // NO! Types don't belong in composables!

// CORRECT - Types in dedicated files
// app/types/map.ts
export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface MapState {
  center: [number, number];
  zoom: number;
}

// Then import correctly:
import type { RoutePoint, MapState } from '~/types/map';
```

### Rule #2: Use @geoql/v-maplibre Components - Not Raw MapLibre

**Always use the Vue component wrappers from @geoql/v-maplibre:**

```vue
<!-- WRONG - Raw MapLibre setup -->
<script setup>
  import { Map } from 'maplibre-gl';
  onMounted(() => {
    const map = new Map({ ... });
  });
</script>

<!-- CORRECT - Use v-maplibre components -->
<script setup>
  import { VMap, VMarker, VControlNavigation } from '@geoql/v-maplibre';
</script>

<template>
  <VMap :options="mapOptions">
    <VMarker :coordinates="[-74.5, 40]" />
    <VControlNavigation position="top-right" />
  </VMap>
</template>
```

**No direct style calls.** An example does not call `map.setLayoutProperty`,
`setPaintProperty`, `addSource`, `removeSource`, `map.addLayer` or
`map.removeLayer`. A direct call is lost after `map.setStyle()` and can run
before the style is parsed. Use a layer component and its props. To hide the
labels of the basemap (every `symbol` layer of the style), bind
`:basemap-labels="false"` on `<VMap>`. Guard:
`tests/unit/no-raw-map-style-calls.test.ts`.

### Rule #2b: deck.gl Layers — Declarative Wrappers ONLY

**NEVER hand-roll deck.gl layer management in example components.** The library ships a declarative Vue wrapper for every deck.gl layer. Use them.

```vue
<!-- WRONG - hand-rolled imperative deck.gl (the "so many watchers" anti-pattern) -->
<script setup lang="ts">
  let TripsLayerClass: typeof import('@deck.gl/geo-layers').TripsLayer | null = null;
  const { updateLayer, removeLayer } = useDeckLayers();
  function syncLayers() {
    for (const trip of props.tripData) {
      updateLayer(`trail-${trip.id}`, new TripsLayerClass({ ... })); // N layers!
    }
  }
  watch(() => [props.currentTime, props.tripData], syncLayers, { deep: true }); // fires 60×/sec
</script>

<!-- CORRECT - declarative library components, one scoped watch each (inside the lib) -->
<script setup lang="ts">
  import {
    VLayerDeckglTrips,
    VLayerDeckglScatterplot,
  } from '@geoql/v-maplibre/deck.gl';
  function getPath(d: TripDatum) {
    return d.path;
  }
  function getTimestamps(d: TripDatum) {
    return d.timestamps;
  }
</script>

<template>
  <VLayerDeckglTrips
    id="trails"
    :data="tripData"
    :get-path="getPath"
    :get-timestamps="getTimestamps"
    :current-time="currentTime"
  />
  <VLayerDeckglScatterplot
    id="vessels"
    :data="positions"
    :get-position="getPos"
  />
</template>
```

**Rules:**

- One deck.gl layer = one `<VLayerDeckgl* >` element. Feed it the WHOLE dataset via `:data` — NEVER loop in script creating one layer per datum.
- For a layer type with no dedicated wrapper, use the generic `<VLayerDeckgl :layer="layerInstance" />` escape hatch — still no `syncLayers`, no app-level animation `watch`.
- Animated time (`currentTime`) is just a reactive prop on `<VLayerDeckglTrips>` — the wrapper's internal watch handles the update. Do NOT add your own watcher for it.
- These components must live inside `<VMap>` (they `inject` the shared deck overlay). The example `Layers.vue` child is rendered inside `<VMap>` in its `MapContainer.vue`, so that holds.

### Rule #3: Follow Import Paths Strictly

**Use the correct import aliases for this Nuxt project:**

```typescript
// CORRECT imports
import type { RoutePoint } from '~/types/map'; // Frontend types
import { useMapState } from '~/composables/use-map'; // Composables
import { cn } from '~/lib/utils'; // Utilities

// WRONG imports - Don't use relative paths for cross-directory imports
import type { RoutePoint } from '../../../types/map'; // NO! Use ~/types
import { useMapState } from '../../composables/use-map'; // NO! Use ~/composables
```

**Import path conventions:**

| Alias | Points To    | Use For                                    |
| ----- | ------------ | ------------------------------------------ |
| `~/`  | `app/`       | Frontend code (types, composables, utils)  |
| `~~/` | Project root | Server utils (rarely needed in components) |
| `@/`  | `app/`       | Alternative to `~/` (both work)            |

### Rule #4: Use Icons via @nuxt/icon - No Inline SVGs

```vue
<!-- WRONG - Inline SVG -->
<svg xmlns="http://www.w3.org/2000/svg" class="size-4">...</svg>

<!-- CORRECT - Use @nuxt/icon -->
<Icon name="lucide:map" class="size-4" />
<Icon name="lucide:layers" class="size-4" />
<Icon name="simple-icons:github" class="size-4" />
```

**Available icon sets:**

- `lucide:*` - General purpose icons (primary)
- `simple-icons:*` - Brand icons (GitHub, etc.)

### Rule #5: Use `size-*` for Square Elements

```vue
<!-- WRONG -->
<Icon name="lucide:check" class="w-4 h-4" />

<!-- CORRECT -->
<Icon name="lucide:check" class="size-4" />
```

### Rule #6: Follow shadcn-vue Component Patterns

UI components live in `app/components/ui/` and follow shadcn-vue conventions:

```
components/ui/
├── button/
│   ├── Button.vue
│   └── index.ts
├── card/
│   ├── Card.vue
│   ├── CardHeader.vue
│   ├── CardContent.vue
│   └── index.ts
```

**Component naming:**

- Folder provides namespace
- Files are PascalCase
- Auto-imported by Nuxt

### Rule #7: No `any` Type - Ever

```typescript
// WRONG
const data: any = response;

// CORRECT
interface MapData {
  /* ... */
}
const data: MapData = response;
// If truly unknown, use `unknown` and narrow with type guards
```

### Rule #8: Use VueUse - Don't Reinvent

```typescript
// WRONG - Manual implementation
const isDark = ref(false);
onMounted(() => {
  isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches;
});

// CORRECT - Use @vueuse/core
import { useColorMode } from '@vueuse/core';
const { isDark } = useColorMode();
```

### Rule #9: Prefer `computed` Over `watch`

```typescript
// WRONG
watch(
  isOpen,
  (value) => {
    state.value = value ? 'expanded' : 'collapsed';
  },
  { immediate: true },
);

// CORRECT
const state = computed(() => (isOpen.value ? 'expanded' : 'collapsed'));
```

### Rule #10: Composable File Naming Convention

**File names must be kebab-case, but exports must be camelCase.**

```typescript
// File: app/composables/use-map-state.ts (kebab-case filename)

// CORRECT - camelCase export
export function useMapState() { ... }

// WRONG - kebab-case export
export function use-map-state() { ... }  // Syntax error anyway!
```

**Pattern:**

| File Name             | Export Name        |
| --------------------- | ------------------ |
| `use-map-state.ts`    | `useMapState()`    |
| `use-route-utils.ts`  | `useRouteUtils()`  |
| `use-geo-location.ts` | `useGeoLocation()` |

**Why?**

- Kebab-case files: Consistent with Nuxt/Vue ecosystem conventions
- CamelCase exports: Required by JavaScript/TypeScript syntax for function names
- Auto-import works correctly with this pattern

### Rule #11: Component Names Must NOT Duplicate Folder Path

**Nuxt auto-imports components using their folder path as prefix. Never include the folder name in the component filename.**

```
# WRONG - Duplicates "Route" from folder path
app/components/examples/route/RoutePlanningTab.vue
→ Auto-imported as: ExamplesRouteRoutePlanningTab  # "Route" appears TWICE!

# CORRECT - No duplication
app/components/examples/route/PlanningTab.vue
→ Auto-imported as: ExamplesRoutePlanningTab  # Clean!
```

**Naming pattern:**

| Folder Path                  | File Name                | Auto-Import Name           |
| ---------------------------- | ------------------------ | -------------------------- |
| `components/examples/route/` | `PlanningTab.vue`        | `ExamplesRoutePlanningTab` |
| `components/examples/route/` | `DeliveryTab.vue`        | `ExamplesRouteDeliveryTab` |
| `components/ui/button/`      | `Button.vue`             | `UiButtonButton` ❌ WRONG  |
| `components/ui/button/`      | `index.vue` or re-export | `Button` via index.ts      |

### Rule #12: Vue Files Have 100 Lines at Most

**A Vue file (`.vue`) has 100 lines at most.** This is true for pages and for components. The unit test `tests/unit/vue-file-rules.test.ts` fails when a file is longer.

When a file grows too large:

1. **Extract sub-components** into the same feature folder
2. **Move logic to composables** (`composables/use-<feature>-<part>.ts`)
3. **Move constants to composables** (not in `.vue` files)

**Example - a large page after the split:**

```
BEFORE (Bad - 600+ lines in one file):
app/pages/examples/maplibre-route.vue    # 600 lines - TOO LARGE!

AFTER (Good - each file has 100 lines at most):
app/pages/examples/valhalla-route-planning.vue  # orchestration only
app/components/examples/route/
├── PlanningTab.vue                           # the map and its layers (NOT RoutePlanningTab!)
├── OptionsPanel.vue                          # one section of the panel
├── OriginMarker.vue
└── DestinationMarker.vue
app/composables/use-route-planning.ts         # state and handlers of the tab
app/composables/use-route-utils.ts            # Shared utilities (kebab-case file!)
```

**Rules for the split** (the same unit test guards the first two):

- **Use a sub-component by its auto-import name.** `components/examples/route/OptionsPanel.vue` is `<ExamplesRouteOptionsPanel />`, not `<OptionsPanel />`. A short tag does not resolve: the type checker is silent, and the browser logs "Failed to resolve component".
- **No `reactive()`, `toRefs()` or `toRef()`.** Destructure a composable (`const { a, b } = useX()`). When a child needs many props, the composable returns ONE `computed` props object (its keys are exactly the props of the child) and ONE plain handlers object, bound with `v-bind` and `v-on`. `reactive()` makes a deep proxy of layer specs, GeoJSON and deck.gl objects.
- **One owner of the state.** A composable with state is called once, in the component that owns the state. Sub-components get props and send events.

**What goes where:**

| What               | Location                             |
| ------------------ | ------------------------------------ |
| Template structure | Page/Component `.vue` file           |
| Business logic     | `composables/feature/use-feature.ts` |
| Constants/Options  | `composables/feature/use-feature.ts` |
| Types              | `app/types/`                         |
| Reusable UI pieces | `components/feature/*.vue`           |

### Rule #13: No Inline Arrow Functions in Vue Templates

**Never use inline arrow functions with multiple parameters in Vue templates. They break syntax highlighting and are harder to debug.**

```vue
<!-- WRONG - Inline arrow function in template -->
<VLayerDeckglScatterplot
  :data="points"
  :get-position="(d) => d.coordinates"
  :get-fill-color="(d, { index }) => getColorByIndex(index)"
  @click="(info, event) => handleClick(info, event)"
/>

<!-- CORRECT - Named functions in script setup -->
<script setup>
  function getPosition(d: PointData) {
    return d.coordinates;
  }

  function getFillColor(d: PointData, { index }: { index: number }) {
    return getColorByIndex(index);
  }

  function handleLayerClick(info: PickingInfo, event: MouseEvent) {
    // Handle click
  }
</script>

<template>
  <VLayerDeckglScatterplot
    :data="points"
    :get-position="getPosition"
    :get-fill-color="getFillColor"
    @click="handleLayerClick"
  />
</template>
```

**When to extract to a named function:**

- Event handlers with **multiple parameters** (e.g., `(info, event) => ...`)
- Complex logic that would be hard to read inline
- Accessor functions with object destructuring

**When inline is acceptable:**

- Simple single-parameter passthrough: `@submit="emit('submit', $event)"`
- No-parameter events: `@click="emit('close')"`
- Simple property access: `:get-radius="(d) => d.size"`

### Rule #14: NEVER Use Inline `import()` in Type Annotations

**Always use top-level `import type` statements. NEVER use inline `import('...')` syntax in type annotations.**

```typescript
// WRONG - Inline import in type annotation
export interface MapLayerProps {
  data?: import('geojson').FeatureCollection; // NO!
  options?: import('maplibre-gl').MapOptions; // NO!
}

export interface ComponentProps {
  iconComponents: Record<string, import('vue').Component>; // NO!
}

// CORRECT - Top-level import type statements
import type { FeatureCollection } from 'geojson';
import type { MapOptions } from 'maplibre-gl';
import type { Component } from 'vue';

export interface MapLayerProps {
  data?: FeatureCollection;
  options?: MapOptions;
}

export interface ComponentProps {
  iconComponents: Record<string, Component>;
}
```

**Why?**

- Inline imports make code harder to read and scan
- They bypass the import organization at the top of the file
- They make it harder to see all dependencies at a glance
- They can confuse IDE tooling and auto-import features
- Top-level imports are consistent with the rest of the codebase

### Rule #15: Basemaps Come From maps.guru and Follow the Color Mode

**Every map that an example draws uses maps.guru.** No basemap style and no basemap tiles (vector or satellite) from another provider: no CARTO, OpenFreeMap, OpenStreetMap, OpenTopoMap, EOX or Esri. The unit test `tests/unit/maps-guru-tiles-only.test.ts` fails when rendering code gets a `style.json` or `{z}/{x}/{y}` tiles from another host.

**The style** comes from `useMapStyle()`. It follows the color mode:

```typescript
const { mapStyle } = useMapStyle();

const mapOptions = computed(() => ({
  style: mapStyle.value,
  center: [-74.5, 40] as [number, number],
  zoom: 9,
}));
```

**Tiles that an example draws itself** (a raster source, a globe with satellite imagery, a deck.gl tile layer) come from `useMapsguruTiles()`:

```typescript
const { satelliteTiles, vectorTiles } = useMapsguruTiles();

const satellite = {
  type: 'raster' as const,
  tiles: [satelliteTiles],
  tileSize: 256,
  maxzoom: MAPSGURU_SATELLITE_MAX_ZOOM,
  attribution: MAPSGURU_SATELLITE_ATTRIBUTION,
};
```

- **Never put the maps.guru key in a code sample.** A sample that shows a tile URL uses `?key=YOUR_MAPS_GURU_API_KEY`.
- maps.guru has no elevation tiles. A terrain mesh may use the open terrarium tiles; the test lists this exception.

### Rule #16: pnpm Catalog Dependencies (CRITICAL)

All dependency versions are managed centrally via **pnpm workspace catalogs** in `pnpm-workspace.yaml`. **NEVER** use direct version strings in this package's `package.json`.

```jsonc
// CORRECT
"dependencies": {
  "@vueuse/core": "catalog:app:mapcn-vue",
  "reka-ui": "catalog:app:mapcn-vue",
  "vue": "catalog:"
}

// WRONG - Direct version strings are forbidden
"dependencies": {
  "@vueuse/core": "^14.2.1",
  "reka-ui": "^2.9.0"
}
```

**When adding a new dependency:**

1. Add the version to the `app:mapcn-vue` catalog in `pnpm-workspace.yaml` under `catalogs:`
2. Reference it here as `"catalog:app:mapcn-vue"`
3. Use `workspace:*` only for internal monorepo packages (e.g., `@geoql/v-maplibre`)

### Rule #17: A Map Library Object Lives in a `shallowRef`

An object of a map library — a MapLibre `Map`, `Marker` or `Popup`, a deck.gl object, a Terra Draw instance, a three.js renderer — is held in a `shallowRef`, never in a deep `ref`, in real code and in the code samples a page shows. A deep `ref` makes `.value` a Vue proxy: every method call pays for the proxy, and the library throws when it froze an object. The unit test `tests/unit/no-deep-map-refs.test.ts` fails on a deep `ref` that holds one.

---

## Tech Stack & Architecture

### Frontend (`app/`)

| Component      | Technology                                    |
| -------------- | --------------------------------------------- |
| **Framework**  | Nuxt 5 with Vue 3 Composition API             |
| **Maps**       | @geoql/v-maplibre + MapLibre GL JS            |
| **Layers**     | deck.gl (core, aggregation, geo, mesh layers) |
| **LiDAR**      | maplibre-gl-lidar                             |
| **UI**         | shadcn-nuxt + Tailwind CSS v4                 |
| **Icons**      | @nuxt/icon (Iconify)                          |
| **Content**    | @nuxt/content for documentation               |
| **Color Mode** | @nuxtjs/color-mode                            |
| **Utilities**  | @vueuse/nuxt                                  |

### Server (`server/`)

| Component        | Technology                                                                              |
| ---------------- | --------------------------------------------------------------------------------------- |
| **Server**       | Nitro 3 on h3 v2 (see Server Code)                                                      |
| **Database**     | **Cloudflare D1** (`mapcn-vue-db`) — see [`server/db/README.md`](./server/db/README.md) |
| **Registry API** | `/r/[name].ts` - shadcn-vue registry endpoint                                           |
| **API Routes**   | `/api/promap` (D1-backed), Valhalla routing, geocoding, trip planner, groundsource      |
| **API pass**     | Every `/api/**` and `/demo-assets/**` route answers only our own pages (see API Routes) |

### Deployment

| Service                | Purpose                                          |
| ---------------------- | ------------------------------------------------ |
| **Cloudflare Workers** | One Worker renders every page and runs the API   |
| **Analytics**          | Plausible + OpenPanel + GA4 via `useAnalytics()` |

---

## Project Structure

```
apps/mapcn-vue/
├── app/
│   ├── assets/
│   │   └── css/
│   │       └── main.css           # Tailwind CSS v4 entry
│   ├── components/
│   │   ├── ui/                    # shadcn-vue components
│   │   │   ├── button/
│   │   │   ├── card/
│   │   │   ├── label/
│   │   │   ├── separator/
│   │   │   ├── sheet/
│   │   │   └── slider/
│   │   ├── CodeBlock.vue          # Code display component
│   │   ├── MapDemo.client.vue     # Homepage map demo
│   │   ├── DeliveryDemo.client.vue
│   │   ├── TripsDemo.client.vue
│   │   └── ActiveUsersDemo.client.vue
│   ├── layouts/
│   │   └── default.vue            # Site layout with header/footer
│   ├── lib/
│   │   └── utils.ts               # cn() utility for Tailwind
│   ├── pages/
│   │   ├── index.vue              # Homepage
│   │   ├── docs/
│   │   │   └── [...slug].vue      # Documentation pages
│   │   └── examples/
│   │       ├── index.vue          # Examples overview
│   │       ├── basic.vue          # Basic map example
│   │       ├── markers.vue        # Markers example
│   │       ├── cluster.vue        # Clustering example
│   │       ├── geojson.vue        # GeoJSON example
│   │       ├── maplibre-*.vue     # MapLibre native examples
│   │       ├── deckgl-*.vue       # deck.gl layer examples
│   │       ├── lidar.vue          # LiDAR viewer example
│   │       └── wind.vue           # Wind layer example
│   ├── plugins/
│   │   └── ssr-width.ts           # SSR width detection
│   ├── utils/
│   │   └── animated-arc-layer.ts  # Custom deck.gl layer
│   └── app.vue                    # Root component
│
├── content/
│   └── docs/                      # Markdown documentation
│       ├── 1.introduction.md
│       ├── 2.installation.md
│       └── 3.components.md
│
├── server/
│   ├── routes/
│   │   ├── api/
│   │   │   ├── geocode.ts         # Reverse geocoding proxy
│   │   │   ├── valhalla.ts        # Valhalla routing proxy
│   │   │   └── trip-planner.ts    # Trip itinerary generator
│   │   └── r/
│   │       └── [name].ts          # Registry API endpoint
│   └── tsconfig.json
│
├── public/
│   └── favicon.svg
│
├── components.json                # shadcn-vue config
├── content.config.ts              # @nuxt/content config
├── nuxt.config.ts                 # Nuxt configuration
├── tailwind.config.js             # Tailwind CSS config (if present)
└── package.json
```

---

## Registry API

The site serves a shadcn-vue compatible registry at `/r/[name]`:

### Available Registries

| Endpoint                    | Description                                                        |
| --------------------------- | ------------------------------------------------------------------ |
| `/r/map`                    | Core map components (VMap, VMarker, VPopup, VControlNavigation)    |
| `/r/map-layers`             | MapLibre native layers (GeoJSON, Vector, Raster, Cluster, PMTiles) |
| `/r/map-deckgl-core`        | deck.gl core layers (Scatterplot, Arc, Line, Path, Polygon)        |
| `/r/map-deckgl-aggregation` | deck.gl aggregation (Heatmap, Hexagon, Grid, Contour)              |
| `/r/map-deckgl-geo`         | deck.gl geo layers (Trips, MVT, Tile, H3, Terrain)                 |
| `/r/map-deckgl-mesh`        | deck.gl mesh layers (SimpleMesh, Scenegraph)                       |
| `/r/map-control-lidar`      | LiDAR point cloud viewer                                           |

### Usage

```bash
npx shadcn-vue@latest add https://mapcn-vue.geoql.in/r/map
```

---

## Map Component Patterns

### Basic Map Setup

```vue
<script setup lang="ts">
  import {
    VMap,
    VMarker,
    VControlNavigation,
    VControlScale,
  } from '@geoql/v-maplibre';

  const { mapStyle } = useMapStyle();

  const mapOptions = computed(() => ({
    style: mapStyle.value,
    center: [-74.5, 40] as [number, number],
    zoom: 9,
  }));
</script>

<template>
  <VMap :options="mapOptions" class="h-[500px] rounded-lg">
    <VMarker :coordinates="[-74.5, 40]" />
    <VControlNavigation position="top-right" />
    <VControlScale position="bottom-left" />
  </VMap>
</template>
```

### deck.gl Layer Pattern

```vue
<script setup lang="ts">
  import { VMap } from '@geoql/v-maplibre';
  import { VLayerDeckglScatterplot } from '@geoql/v-maplibre/deck.gl';

  const points = ref([
    { position: [-74.5, 40], color: [255, 0, 0] },
    { position: [-73.5, 41], color: [0, 255, 0] },
  ]);
</script>

<template>
  <VMap :options="mapOptions">
    <VLayerDeckglScatterplot
      id="scatter"
      :data="points"
      :get-position="(d) => d.position"
      :get-fill-color="(d) => d.color"
      :radius-scale="100"
    />
  </VMap>
</template>
```

### Client-Only Components

For components that need browser APIs (WebGL, etc.), use `.client.vue` suffix:

```
components/
├── MapDemo.client.vue      # Only renders on client
└── HeavyChart.client.vue
```

Or use `<ClientOnly>`:

```vue
<template>
  <ClientOnly>
    <VMap :options="mapOptions" />
    <template #fallback>
      <div class="h-[500px] bg-muted animate-pulse rounded-lg" />
    </template>
  </ClientOnly>
</template>
```

---

## Example Page Pattern

Each example page should follow this structure:

```vue
<script setup lang="ts">
  import { VMap, /* other components */ } from '@geoql/v-maplibre';

  // 1. Color mode for theme-aware styles
  const colorMode = useColorMode();

  // 2. Computed map style based on color mode
  const mapStyle = computed(() => /* ... */);

  // 3. Map options
  const mapOptions = computed(() => ({
    style: mapStyle.value,
    center: [lng, lat] as [number, number],
    zoom: 10,
  }));

  // 4. Example-specific state
  const data = ref(/* ... */);

  // 5. Code example for display
  const codeExample = `
  <template>
    <VMap :options="mapOptions">
      <!-- ... -->
    </VMap>
  </template>
  `;
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <!-- Title and description -->
    <h1 class="text-3xl font-bold mb-4">Example Title</h1>
    <p class="text-muted-foreground mb-8">Description of this example.</p>

    <!-- Map -->
    <div class="mb-8 rounded-lg overflow-hidden border">
      <VMap :options="mapOptions" class="h-[500px]">
        <!-- Map contents -->
      </VMap>
    </div>

    <!-- Code example -->
    <LazyCodeBlock :code="codeExample" language="vue" />
  </div>
</template>
```

---

## Server Code

The app runs on Nuxt 5: Nitro 3 and h3 v2. `apps/docs` is still on Nuxt 4, so
do not copy server code between the two.

| Need                         | Use                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| h3 helpers                   | `import { createError, defineEventHandler, getQuery } from 'nuxt/server'` (no auto-import) |
| `$fetch` to another host     | `import { $fetch } from 'ofetch'` (Nitro 3 has no global one)                              |
| Our own routes               | `serverFetch(event, '/api/…')` from `nuxt/server`                                          |
| Plugin / task                | `definePlugin` from `nitro` / `defineTask` from `nitro/task`                               |
| Path, method, headers        | `event.url.pathname`, `event.req.method`, `event.req.headers`, `event.res.headers`         |
| D1, rate limits, `waitUntil` | `workerEnv(event)`, `workerWaitUntil(event, promise)` (`server/utils/worker.ts`)           |
| Errors                       | `createError({ status, statusText, data, headers })`                                       |

A thrown error drops the headers that were set on `event.res`. Pass them as
`createError({ headers })`. Files directly in `server/utils/` are auto-imported
by handlers, but a util that a unit test loads imports its siblings itself.

---

## API Routes

### ProMap (D1-backed)

`GET /api/promap?bbox=W,S,E,N&limit=5000` returns viewport-bounded ZIP-level
rows from the Cloudflare D1 `promap` table, sorted by `size_rank ASC`
(biggest cities first). Local dev falls back to `better-sqlite3` reading the
Miniflare emulator file directly.

The route uses the standard server pattern: `defineRouteMeta` for
OpenAPI metadata, `getValidatedQuery` for input parsing, `createError` for
error responses. See [`server/routes/api/promap.get.ts`](./server/routes/api/promap.get.ts).

**Contributors on their own CF account**: follow [`server/db/README.md`](./server/db/README.md)
to provision your own D1 database and apply the schema + seed.

### Valhalla Routing Proxy

```typescript
// server/routes/api/valhalla.ts
import { createError, getQuery } from 'nuxt/server';
import { $fetch } from 'ofetch';

export default defineEdgeCachedHandler(
  async (event) => {
    const json = valhallaJson(getQuery(event).json); // bounded input
    if (json === null) throw createError({ status: 400 });
    return $fetch(
      `https://valhalla1.openstreetmap.de/route?json=${encodeURIComponent(json)}`,
    );
  },
  { maxAge: 60 * 60 },
);
```

### Trip Planner

```typescript
// server/routes/api/trip-planner.ts
// Uses Overpass API to fetch POIs along a route
// Generates multi-day itinerary with activities
```

### API Pass (every `/api/**` and `/demo-assets/**` route)

These routes exist for the example pages. They answer only a browser that
holds an **API pass**, so a script cannot spend the upstream quotas. `Origin`,
`Referer` and `Sec-Fetch-Site` are not the control: a script can send any
header.

| Part            | File                                              | What it does                                                                              |
| --------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Rules           | `server/utils/api-pass.ts`                        | Signs and verifies the pass, verifies Turnstile, decides which paths are guarded          |
| Guard           | `server/middleware/api-guard.ts`                  | Runs before every route. 403 `origin`, 401 `challenge`, 429 `resting`                     |
| Pass route      | `server/routes/api/session.post.ts`               | Turnstile token in, pass cookie out (30 minutes, bound to the address and the user agent) |
| Input bounds    | `server/utils/api-inputs.ts`                      | The hard bound of each input that reaches a database or an upstream service               |
| Browser side    | `app/utils/api-pass.ts`, `app/utils/api-fetch.ts` | Invisible Turnstile check, `apiFetch()`, `ensureApiPass()`                                |
| Page composable | `app/composables/use-api-pass.ts`                 | `ready` for pages whose libraries fetch `/demo-assets` by themselves                      |
| Visitor notice  | `app/components/examples/api-pass/Notice.vue`     | Says that live data is off when the check fails                                           |

**Edge layer.** A WAF custom rule on the `geoql.in` zone (Managed Challenge)
stands before the Worker for `mapcn-vue.geoql.in` paths under `/api/` and
`/demo-assets/`, except `/api/session` and `/api/_nuxt_icon/`. The Turnstile
widget gives the browser a clearance (pre-clearance, level `managed`), so the
one check opens both layers. The firewall answers a request with no clearance
with a 403 and `cf-mitigated: challenge`; `fetchWithPass` then runs the check
again. A new open route under `/api` needs an exception in that rule too.

**Rules for new code:**

1. A new file under `server/routes/api/` is guarded with no extra work. Do not
   add a route there for agents or tools: an open surface goes under `/mcp`,
   `/a2a`, `/r/` or `/.well-known/`, and never appears in the API catalog
   unless a client without a browser can call it.
2. A pass is not trust: anyone with a browser gets one. Give every input that
   reaches a database or an upstream service a hard bound in
   `server/utils/api-inputs.ts`, with a test. Cache what does not change with
   `defineEdgeCachedHandler`, and give it a `key` when only a few inputs
   decide the answer.
3. In `app/`, call our own API with `apiFetch<T>(url, options)`. A plain
   `$fetch('/api/...')` or `fetch('/api/...')` gets a 401 in production
   (`tests/unit/api-fetch-only.test.ts` fails on such code).
4. When a library fetches `/demo-assets/**` by itself (a map source, a tile
   loader), mount the map only when `useApiPass().ready` is true. Put the
   `v-if` on `<VMap>`, never on a layer beside map controls.
5. On the server, do not call our own API over HTTP. A call that a handler
   makes inside the Worker (`serverFetch(event, '/api/…')`) needs a pass like any
   other request, because some routes fetch a path that the visitor chose (the
   share-image route `/_og/r/<path>`). Import the function from
   `server/utils/` instead, and let a page read the API after it mounts.
   `nuxt dev` has no guard and the browser skips the check there.
6. To run the whole flow locally: build with
   `NUXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA`, put
   `NUXT_API_PASS_SECRET`, `NUXT_API_PASS_TURNSTILE_SECRET=1x0000000000000000000000000000000AA`
   and `NUXT_API_PASS_HOSTNAMES=example.com` in `.output/server/.dev.vars`
   (Cloudflare's documented test keys; the file is ignored by git), then run
   `wrangler dev --config .output/server/wrangler.json`.

---

## Styling Conventions

### Tailwind CSS v4

This project uses Tailwind CSS v4 with the new `@tailwindcss/vite` plugin:

```typescript
// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  vite: {
    plugins: [tailwindcss()],
  },
});
```

### Theme Variables

Use CSS variables for theming (defined in `main.css`):

```vue
<template>
  <div class="bg-background text-foreground">
    <p class="text-muted-foreground">Muted text</p>
    <div class="border-border bg-card">Card content</div>
  </div>
</template>
```

### Common Patterns

```vue
<!-- Card with hover effect -->
<div
  class="rounded-lg border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
>

<!-- Map container with rounded corners -->
<div class="h-[500px] rounded-lg overflow-hidden border">
  <VMap :options="mapOptions" class="h-full w-full" />
</div>

<!-- Badge -->
<span
  class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
>
  Badge
</span>
```

---

## Development Commands

```bash
# Development (from this directory)
pnpm run dev              # Start dev server (http://localhost:3000)

# Build
pnpm run build            # Build for production
pnpm run preview          # Preview production build

# Linting
pnpm run lint             # Run oxlint

# From monorepo root
pnpm run dev:mapcn        # Start this app
pnpm run build:mapcn      # Build this app
```

---

## Deployment

### Cloudflare Workers

The site is one Worker, `mapcn-vue` (Nitro preset `cloudflare_module`). The
build writes the Worker config to `.output/server/wrangler.json` from
`nitro.cloudflare.wrangler` in `nuxt.config.ts`; there is no hand-written
`wrangler.json`. The build still prerenders every page, for the sitemap, the
payloads and the share images, and a hook in `nuxt.config.ts` then removes the
HTML: a static page would reach the visitor without the nonce CSP, the `Link`
header and the Markdown answer. CI deploys with
`wrangler deploy --config .output/server/wrangler.json`, then checks that a
request with no API pass is refused and that the agent surfaces answer.

### Environment Variables

Worker secrets, read at request time through `useRuntimeConfig()`:

| Variable                         | Purpose                                                                                                                                            |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NUXT_API_PASS_SECRET`           | Signs the API pass. Unset: no pass is issued, guarded routes answer 401                                                                            |
| `NUXT_API_PASS_TURNSTILE_SECRET` | Secret key of the Turnstile widget "mapcn-vue api pass"                                                                                            |
| `NUXT_DEMO_ASSETS_API_BASE`      | Origin of the key-holding upstream of `/demo-assets`                                                                                               |
| `NUXT_DEMO_ASSETS_API_KEY`       | Its key. Unset: the proxy answers 503                                                                                                              |
| `NUXT_GOOGLE_FLOOD_API_KEY`      | Google Flood Forecasting API key                                                                                                                   |
| `NUXT_OPENPANEL_CLIENT_SECRET`   | Server-side OpenPanel events                                                                                                                       |
| `NUXT_APP_SECRET`                | Signs OG image URLs (`nuxt-og-image`)                                                                                                              |
| `NUXT_OPENWEATHERMAP_API_KEY`    | Weather upstream key of the task `weather:refresh` (read from the Worker environment). Unset: the task does nothing and `/api/weather` answers 503 |

Weather for the Wind and Interpolate Heatmap examples: the browser never
calls the weather service. The scheduled task `weather:refresh`
(`server/tasks/weather`, every 10 minutes) asks it for 40 points and keeps
them in the D1 table `weather_points`; `/api/weather?grid=wind|temperature`
only reads that table (`server/utils/weather.ts`). 40 calls each 10 minutes
is about 180,000 calls a month, below the free plan of the service (60 calls
a minute, 1,000,000 a month) and below the 50 subrequests of one Worker run.

Build-time values (public, baked into the client bundle):
`NUXT_PUBLIC_MAPSGURU_API_KEY`, `NUXT_PUBLIC_OPENPANEL_CLIENT_ID`, and
`NUXT_PUBLIC_TURNSTILE_SITE_KEY` (only to replace the site key for a local
run; the production site key is a literal in `nuxt.config.ts`).

---

## AI Assistant Pre-Flight Checklist

Before every code change:

1. **Am I defining a type/interface?**
   - [ ] Placing in `app/types/` (NOT in components or composables)?
   - [ ] Using `import type { ... } from '~/types/...'`?

2. **Am I using a map component?**
   - [ ] Using @geoql/v-maplibre components, NOT raw MapLibre?
   - [ ] Map style is color-mode aware?

3. **Am I importing correctly?**
   - [ ] Using `~/` alias for app-level imports?
   - [ ] NOT using relative paths like `../../../`?

4. **Am I using an icon?**
   - [ ] Using `<Icon name="lucide:..." />` from @nuxt/icon?
   - [ ] NOT inline SVG strings?

5. **Am I creating a component?**
   - [ ] Following shadcn-vue folder structure?
   - [ ] Component is concise (~100 lines)?
   - [ ] Using `.client.vue` suffix if browser-only?
   - [ ] No inline arrow functions with multiple parameters in template?

6. **Am I setting equal width/height?**
   - [ ] Using `size-*` not `w-* h-*`?

7. **Am I writing example code?**
   - [ ] Including code snippet for display?
   - [ ] Following the example page pattern?
   - [ ] Color mode support included?

### Preferred Patterns

1. **Place types in `app/types/`** - never inline in components/composables
2. **Use @geoql/v-maplibre components** for all map functionality
3. **Support dark/light mode** with computed map styles
4. **Use VueUse** utilities instead of manual implementations
5. **Keep components small** and extract to composables when needed
6. **Follow shadcn-vue conventions** for UI components
7. **Use `size-*`** for square elements
8. **Use `computed`** for derived state, not `watch`
9. **Use top-level `import type`** - never inline `import()` in types
10. **Use named functions** for multi-parameter event handlers

---

## Laws of UX

Design principles to follow when building components, pages, and interactions. Reference: [lawsofux.com](https://lawsofux.com/)

| #   | Law                              | Description                                                                        |
| --- | -------------------------------- | ---------------------------------------------------------------------------------- |
| 1   | **Aesthetic-Usability Effect**   | Users perceive aesthetically pleasing design as more usable                        |
| 2   | **Choice Overload**              | People get overwhelmed with too many options                                       |
| 3   | **Chunking**                     | Break information into meaningful groups                                           |
| 4   | **Cognitive Bias**               | Systematic errors in thinking influence perception and decisions                   |
| 5   | **Cognitive Load**               | Minimize mental resources needed to interact with an interface                     |
| 6   | **Doherty Threshold**            | Keep interactions under 400ms so neither user nor system waits                     |
| 7   | **Fitts's Law**                  | Time to reach a target depends on distance and size — make targets large and close |
| 8   | **Flow**                         | Design for full immersion — minimize interruptions                                 |
| 9   | **Goal-Gradient Effect**         | Motivation increases with proximity to a goal — show progress                      |
| 10  | **Hick's Law**                   | Decision time increases with number and complexity of choices                      |
| 11  | **Jakob's Law**                  | Users prefer your site to work like sites they already know                        |
| 12  | **Law of Common Region**         | Elements sharing a boundary are perceived as grouped                               |
| 13  | **Law of Proximity**             | Objects near each other are perceived as grouped                                   |
| 14  | **Law of Prägnanz**              | People interpret complex images as the simplest form possible                      |
| 15  | **Law of Similarity**            | Similar elements are perceived as a group                                          |
| 16  | **Law of Uniform Connectedness** | Visually connected elements are perceived as more related                          |
| 17  | **Mental Model**                 | Users carry expectations about how systems work                                    |
| 18  | **Miller's Law**                 | Working memory holds 7 (±2) items — chunk information accordingly                  |
| 19  | **Occam's Razor**                | Prefer the simplest solution with fewest assumptions                               |
| 20  | **Paradox of the Active User**   | Users never read manuals — they start using immediately                            |
| 21  | **Pareto Principle**             | 80% of effects come from 20% of causes — focus on high-impact work                 |
| 22  | **Parkinson's Law**              | Tasks expand to fill available time — set constraints                              |
| 23  | **Peak-End Rule**                | Experiences are judged by their peak moment and ending                             |
| 24  | **Postel's Law**                 | Be liberal in what you accept, conservative in what you send                       |
| 25  | **Selective Attention**          | Users focus on stimuli related to their goals                                      |
| 26  | **Serial Position Effect**       | First and last items in a series are remembered best                               |
| 27  | **Tesler's Law**                 | Every system has irreducible complexity — put it in the right place                |
| 28  | **Von Restorff Effect**          | The item that differs from the rest is most memorable                              |
| 29  | **Working Memory**               | Cognitive system that temporarily holds info for tasks                             |
| 30  | **Zeigarnik Effect**             | Incomplete tasks are remembered better than complete ones                          |

---

## Practical Typography

From Butterick's Practical Typography — rules for the showcase site.

### Core Rules

| Rule             | Guideline                                           |
| ---------------- | --------------------------------------------------- |
| Body text size   | 19–22px for web, 1.4–1.6 line height                |
| Line length      | 45–90 characters per line (2–3 lowercase alphabets) |
| Quotes           | Curly quotes, not straight                          |
| Sentence spacing | One space between sentences, not two                |
| Underlining      | Only for links — never for emphasis                 |

### Web Typography

| Rule           | Guideline                                                  |
| -------------- | ---------------------------------------------------------- |
| Font families  | Max 2 families (system stack or well-chosen web fonts)     |
| Minimum size   | Body text never smaller than 16px                          |
| Alignment      | Left-align body text — avoid centered body text            |
| Emphasis       | Bold or italic, not ALL CAPS                               |
| Contrast       | Sufficient contrast between text and background            |
| Headings       | Visually distinct via size/weight, not just bold           |
| Paragraphs     | Use either indents OR space between — not both             |
| Letter-spacing | Don't letterspace lowercase text                           |
| Tables         | Minimize borders; numbers right-aligned, text left-aligned |
| Color          | Use sparingly for semantics, not decoration                |
| Max line width | ~80 characters                                             |

---

**Last Updated:** 2026-05-12
**Maintainer:** GeoQL Team

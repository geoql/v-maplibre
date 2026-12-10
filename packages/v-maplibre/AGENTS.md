# AGENTS.md - @geoql/v-maplibre Library Guide

> **For AI Coding Assistants (Claude Code, Cursor, Copilot, etc.)**
> This file helps AI agents understand the library architecture, conventions, and best practices for @geoql/v-maplibre.

---

## Project Overview

**@geoql/v-maplibre** is a Vue 3 component library for MapLibre GL. It provides reactive, composable map components with full TypeScript support, including 50+ layer components for MapLibre native layers, deck.gl visualization, LiDAR, and more.

### Key Capabilities

- **Core Components**: VMap, VMarker, VPopup
- **MapLibre Layers**: GeoJSON, Vector, Raster, Image, Video, Canvas, Cluster, PMTiles, Route
- **deck.gl Layers**: 30+ visualization layers (Scatterplot, Arc, Hexagon, H3, Trips, etc.)
- **Specialty Layers**: COG/GeoTIFF, Wind particles, LiDAR point clouds
- **Controls**: Navigation, Scale, Geolocate, Fullscreen, Attribution, LiDAR

---

## Skills Integration & Priority

This package uses **one** project-pinned skill from [`.agents/skills/`](../../.agents/skills/):

| Skill                                                                    | When to Load                                       |
| ------------------------------------------------------------------------ | -------------------------------------------------- |
| [`vue-best-practices`](../../.agents/skills/vue-best-practices/SKILL.md) | Any Vue 3 component / composable / reactivity work |

`mapcn-vue-design`, `nuxt-best-practices`, `nuxt-seo-best-practices`, `nuxt-geo-best-practices` do **not** apply — this is a framework-agnostic library that runs in any Vue 3 host (Nuxt, Vite, Vue CLI, plain HTML).

**Priority rule: This AGENTS.md ALWAYS takes precedence over generic skills when they conflict.**

### Known Conflicts (AGENTS.md wins)

| Skill Says                                              | AGENTS.md Says (Use This)                                                                                                                              |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pass map/state via props for clarity                    | Use **`injectMap()`** — all layer and control components receive the parent map via `provide/inject` (see Rule #2 below)                               |
| One deck.gl `MapboxOverlay` per layer                   | Use **shared `useDeckOverlay` composable** — single overlay per VMap, multiple deck.gl layers stacked through it (see Rule #7 below)                   |
| Auto-clean DOM via Vue lifecycle                        | **Manually `removeLayer` / `removeControl`** in `onUnmounted` — MapLibre owns the canvas, Vue's unmount won't remove map artifacts (see Rule #3 below) |
| Use `reactive()` for option objects                     | Use **`ref()` + `watch()`** for MapLibre options — `reactive()` proxies break MapLibre's identity checks                                               |
| Compute layer instances inside `computed`               | **Create deck.gl layers inside `watch()` callbacks** — creating them in `computed` triggers GPU resource churn on every reactive update                |
| Use `useFetch` for tile / data loading                  | **Don't.** Library code can't import Nuxt-specific composables. Use `fetch()` directly inside layer setup.                                             |
| Use `defineProps<Props>()` with optional inferred types | Use **`withDefaults(defineProps<Props>(), { ... })`** with explicit defaults — Vue's runtime needs concrete defaults for optional props                |
| `as any` to silence deck.gl generic inference           | **Forbidden.** Use precise deck.gl types (`GeoJsonLayerProps`, `PickingInfo`, `Color`) — see Rule #5 below                                             |

### What Skills Add (Not in AGENTS.md)

- **`vue-best-practices`** — `ref` vs `reactive`, `shallowRef`, avoiding destructure on reactive objects, `v-once`/`v-memo`, `defineAsyncComponent`, `KeepAlive`, single-responsibility composables, return refs not reactive objects, `v-show` vs `v-if`, proper `:key` usage

---

## CRITICAL RULES - NEVER VIOLATE THESE

### Rule #1: All Components Must Use Vue 3 Composition API

```typescript
// CORRECT
<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { injectMap } from '../utils/injects';
</script>

// WRONG - Options API
<script lang="ts">
export default {
  data() { ... },
  methods: { ... }
}
</script>
```

### Rule #2: Use `injectMap()` to Access Parent Map

All layer and control components must access the map instance via injection:

```typescript
// CORRECT
const map = injectMap();

// WRONG - Prop drilling
const props = defineProps<{ map: Map }>();
```

### Rule #3: Components Must Handle Lifecycle Properly

```typescript
// CORRECT - Add on mount, remove on unmount
onMounted(() => {
  const mapInstance = map.value;
  if (!mapInstance) return;
  mapInstance.addLayer(layer);
});

onUnmounted(() => {
  const mapInstance = map.value;
  if (!mapInstance) return;
  if (mapInstance.getLayer(props.id)) {
    mapInstance.removeLayer(props.id);
  }
});

// WRONG - Missing cleanup
onMounted(() => {
  map.value?.addLayer(layer);
});
```

### Rule #4: Use TypeScript for All Props and Events

```typescript
// CORRECT - Fully typed
interface Props {
  id: string;
  data: GeoJSONFeatureCollection;
  fillColor?: Color;
}

const props = withDefaults(defineProps<Props>(), {
  fillColor: [0, 0, 255, 200],
});

const emit = defineEmits<{
  click: [info: PickingInfo];
  hover: [info: PickingInfo];
}>();

// WRONG - No types
const props = defineProps(['id', 'data', 'fillColor']);
```

### Rule #5: No `any` Type - Ever

```typescript
// WRONG
const layer: any = new GeoJsonLayer({ ... });

// CORRECT
const layer: GeoJsonLayer<FeatureCollection> = new GeoJsonLayer({ ... });
// Or use specific deck.gl types
import type { GeoJsonLayerProps } from '@deck.gl/layers';
```

### Rule #6: Export All Components from index.ts

Every new component must be exported from `src/index.ts`:

```typescript
// src/index.ts
export { default as VMap } from './map/VMap.vue';
export { default as VMarker } from './markers/VMarker.vue';
export { default as VLayerDeckglScatterplot } from './layers/deckgl/scatterplot/VLayerDeckglScatterplot.vue';
```

### Rule #7: deck.gl Layers Must Use `useDeckOverlay` Composable

```typescript
// CORRECT - Use shared composable
import { useDeckOverlay } from '../_shared/use-deck-overlay';

const { updateLayer, removeLayer } = useDeckOverlay(props.id);

watch(() => props.data, () => {
  updateLayer(createLayer());
});

// WRONG - Direct MapboxOverlay manipulation
import { MapboxOverlay } from '@deck.gl/mapbox';
const overlay = new MapboxOverlay({ ... }); // Don't do this per-layer
```

### Rule #8: Component File Structure

Each component type has a specific directory structure:

```
src/
├── layers/
│   ├── deckgl/
│   │   ├── _shared/
│   │   │   ├── index.ts
│   │   │   ├── types.ts
│   │   │   └── use-deck-overlay.ts    # Shared composable
│   │   ├── scatterplot/
│   │   │   ├── VLayerDeckglScatterplot.vue
│   │   │   └── index.ts
│   │   └── ...
│   └── index.ts
├── controls/
│   ├── navigation/
│   │   ├── VControlNavigation.vue
│   │   ├── index.ts
│   │   └── types.ts
│   └── ...
└── index.ts
```

### Rule #9: Published-Package Dependency Pinning (CRITICAL)

This package is **published to npm** as `@geoql/v-maplibre` (`"private": false`). It is installed by public-facing users via `npm install`, `yarn add`, `bun add`, etc. — **none of which understand pnpm's `catalog:` protocol**.

All `dependencies`, `devDependencies`, and `peerDependencies` in **this file** MUST use real semver. Catalog refs are only allowed in `apps/*` and other `"private": true` workspace members where they get resolved by pnpm at install time and never reach end users.

```jsonc
// CORRECT - real semver in every dep block
"dependencies": {
  "maplibre-gl": "^6.0.0",
  "pmtiles": "^4.4.1"
},
"devDependencies": {
  "@deck.gl/core": "^9.3.2",
  "three": "^0.184.0"
},
"peerDependencies": {
  "@deck.gl/core": "^9.3.0",
  "vue": "^3.5.0"
}

// WRONG - catalog refs break `npm install` for end users
// and break `npm install <git-url>` for source-fork builders
"dependencies": {
  "maplibre-gl": "catalog:default",
  "three": "catalog:pkg:v-maplibre"
}
```

**Why this matters:**

- End users running `npm install @geoql/v-maplibre` get whatever `dependencies` lists. If it says `catalog:`, npm reports `EUNSUPPORTEDPROTOCOL` and the install fails.
- pnpm DOES replace `catalog:` on `pnpm publish`, but the file at HEAD on GitHub is what users see — and what tools like Renovate, Snyk, and GitHub's dep graph parse.
- `npm install github:geoql/v-maplibre#main` (install from a git ref) skips pnpm entirely → catalog refs aren't replaced → install fails.
- Per-monorepo catalogs in `pnpm-workspace.yaml` are still useful: they keep `apps/mapcn-vue` and `apps/docs` aligned with this package's version expectations. But this file MUST mirror the catalog values manually.

**When adding a new dependency:**

1. Add it as real semver to this `package.json` and to `packages/v-maplibre/jsr.json` (npm + JSR are both public publish targets — both must work without pnpm).
2. There is **no** `pkg:v-maplibre` catalog in `pnpm-workspace.yaml` (removed — it would just duplicate this file). If `apps/mapcn-vue` or `apps/docs` happen to import the same package directly, those apps reference the `app:mapcn-vue` / `app:docs` catalog instead — those are private workspaces where `catalog:` is safe.
3. Renovate / Dependabot will scan this `package.json` and `jsr.json` together — keep their version pins in sync on every bump or you'll get cross-target drift PRs.

---

## Tech Stack

| Component      | Technology                                       |
| -------------- | ------------------------------------------------ |
| **Framework**  | Vue 3.5+ (Composition API)                       |
| **Build**      | Vite 7                                           |
| **Testing**    | Vitest + Vue Test Utils                          |
| **Types**      | TypeScript 5.8+                                  |
| **Linting**    | oxlint                                           |
| **Formatting** | Prettier                                         |
| **Core Dep**   | MapLibre GL JS 6.x                               |
| **Optional**   | deck.gl 9.x, maplibre-gl-lidar, maplibre-gl-wind |

---

## Project Structure

```
packages/v-maplibre/
├── src/
│   ├── constants/
│   │   └── events/
│   │       ├── index.ts
│   │       ├── layer.ts
│   │       ├── map.ts
│   │       ├── marker.ts
│   │       └── popup.ts
│   ├── controls/
│   │   ├── attribution/
│   │   ├── fullscreen/
│   │   ├── geolocate/
│   │   ├── lidar/
│   │   ├── navigation/
│   │   ├── scale/
│   │   └── index.ts
│   ├── layers/
│   │   ├── deckgl/
│   │   │   ├── _shared/           # Shared composables
│   │   │   ├── cog/
│   │   │   ├── contour/
│   │   │   ├── geohash/
│   │   │   ├── geojson/
│   │   │   ├── great-circle/
│   │   │   ├── grid/
│   │   │   ├── h3-cluster/
│   │   │   ├── h3-hexagon/
│   │   │   ├── hexagon/
│   │   │   ├── path/
│   │   │   ├── point-cloud/
│   │   │   ├── polygon/
│   │   │   ├── quadkey/
│   │   │   ├── s2/
│   │   │   ├── screen-grid/
│   │   │   ├── simple-mesh/
│   │   │   ├── solid-polygon/
│   │   │   ├── terrain/
│   │   │   ├── tile/
│   │   │   ├── tile-3d/
│   │   │   ├── trips/
│   │   │   ├── wind-particle/
│   │   │   └── wms/
│   │   └── index.ts
│   ├── map/
│   │   └── VMap.vue
│   ├── markers/
│   │   └── VMarker.vue
│   ├── popups/
│   │   └── VPopup.vue
│   ├── utils/
│   │   ├── index.ts
│   │   ├── injects.ts            # provide/inject utilities
│   │   └── symbols.ts            # InjectionKey symbols
│   └── index.ts                  # Main export
│
├── test/
│   ├── controls/
│   ├── layers/
│   ├── map/
│   ├── markers/
│   ├── utils/
│   ├── index.test.ts
│   └── setup.ts
│
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── tsconfig.build.json
└── package.json
```

---

## Component Patterns

### Core Component (VMap)

```vue
<script setup lang="ts">
  import { ref, onMounted, onUnmounted, provide, watch } from 'vue';
  import {
    Map as MaplibreMap,
    type Map,
    type MapMouseEvent,
    type MapOptions,
  } from 'maplibre-gl';
  import { MAP_INJECTION_KEY } from '../utils/symbols';

  interface Props {
    options: MapOptions;
  }

  const props = defineProps<Props>();
  const emit = defineEmits<{
    load: [map: Map];
    click: [e: MapMouseEvent];
  }>();

  const mapContainer = ref<HTMLDivElement | null>(null);
  const map = ref<Map | null>(null);

  provide(MAP_INJECTION_KEY, map);

  onMounted(() => {
    if (!mapContainer.value) return;

    map.value = new MaplibreMap({
      container: mapContainer.value,
      ...props.options,
    });

    map.value.on('load', () => emit('load', map.value!));
  });

  onUnmounted(() => {
    map.value?.remove();
  });
</script>
```

### deck.gl Layer Component

```vue
<script setup lang="ts">
  import { watch, onMounted, onUnmounted } from 'vue';
  import { ScatterplotLayer } from '@deck.gl/layers';
  import type { Color, PickingInfo } from '@deck.gl/core';
  import { useDeckOverlay } from '../_shared/use-deck-overlay';
  import { injectMap } from '../../utils/injects';

  interface Props {
    id: string;
    data: unknown[];
    getPosition: (d: unknown) => [number, number];
    getRadius?: (d: unknown) => number;
    getFillColor?: Color | ((d: unknown) => Color);
    radiusMinPixels?: number;
    pickable?: boolean;
  }

  const props = withDefaults(defineProps<Props>(), {
    radiusMinPixels: 1,
    pickable: false,
  });

  const emit = defineEmits<{
    click: [info: PickingInfo];
    hover: [info: PickingInfo];
  }>();

  const map = injectMap();
  const { updateLayer, removeLayer } = useDeckOverlay(props.id);

  function createLayer() {
    return new ScatterplotLayer({
      id: props.id,
      data: props.data,
      getPosition: props.getPosition,
      getRadius: props.getRadius,
      getFillColor: props.getFillColor,
      radiusMinPixels: props.radiusMinPixels,
      pickable: props.pickable,
      onClick: (info) => emit('click', info),
      onHover: (info) => emit('hover', info),
    });
  }

  onMounted(() => {
    updateLayer(createLayer());
  });

  watch(
    () => [props.data, props.getRadius, props.getFillColor],
    () => {
      updateLayer(createLayer());
    },
  );

  onUnmounted(() => {
    removeLayer();
  });
</script>

<template>
  <slot></slot>
</template>
```

### Control Component

```vue
<script setup lang="ts">
  import { onMounted, onUnmounted } from 'vue';
  import { NavigationControl } from 'maplibre-gl';
  import { injectMap } from '../../utils/injects';

  interface Props {
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  }

  const props = withDefaults(defineProps<Props>(), {
    position: 'top-right',
  });

  const map = injectMap();
  let control: NavigationControl | null = null;

  onMounted(() => {
    const mapInstance = map.value;
    if (!mapInstance) return;

    control = new NavigationControl();
    mapInstance.addControl(control, props.position);
  });

  onUnmounted(() => {
    const mapInstance = map.value;
    if (!mapInstance || !control) return;
    mapInstance.removeControl(control);
  });
</script>

<template>
  <slot></slot>
</template>
```

---

## Testing Patterns

### Component Test

```typescript
import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref } from 'vue';
import VControlNavigation from '../controls/navigation/VControlNavigation.vue';
import { MAP_INJECTION_KEY } from '../utils/symbols';

describe('VControlNavigation', () => {
  it('adds control to map on mount', async () => {
    const mockMap = {
      addControl: vi.fn(),
      removeControl: vi.fn(),
    };

    const wrapper = mount(VControlNavigation, {
      global: {
        provide: {
          [MAP_INJECTION_KEY]: ref(mockMap),
        },
      },
      props: {
        position: 'top-right',
      },
    });

    expect(mockMap.addControl).toHaveBeenCalled();
  });
});
```

---

## Development Commands

```bash
# Development (from this directory)
pnpm run dev              # Start Vite dev server

# Build
pnpm run build            # Build library + types

# Testing
pnpm run test             # Run tests
pnpm run test:ui          # Test with UI
pnpm run test:coverage    # Coverage report

# Linting
pnpm run lint             # Run oxlint
pnpm run lint:fix         # Fix lint issues

# Formatting
pnpm run format           # Format with oxfmt
pnpm run format:check     # Check formatting

# From monorepo root
pnpm run dev:lib      # Watch mode
```

### Build notes

- **The MapLibre worker comes from the app's own `maplibre-gl`. This package
  ships no MapLibre worker code.** A worker built here is fixed to one release,
  and a worker from one release next to a main thread from another breaks the
  map (6.20.0 changed a struct-array layout; a 6.19.0 worker throws
  `Length of new data is N, which doesn't match...`).
- `src/utils/maplibre-worker-url.ts` holds ONE worker reference that the
  app's bundler resolves: `new URL('maplibre-gl/dist/maplibre-gl-worker.mjs',
  import.meta.url)`. Keep it a string literal; a bundler cannot see a variable.
  Never add a second reference such as `new Worker(new URL('./maplibre-worker.js',
  import.meta.url))`: an app's bundler builds a second 556 kB MapLibre worker
  from it, and Nuxt preloads both copies on every page.
- Vite 8 dev (pre-bundled deps) does not resolve that reference. It rewrites
  it to `<dist of this package>/maplibre-gl/dist/maplibre-gl-worker.mjs`.
  `pickWorkerUrl` detects this and returns `<dist>/maplibre-worker.js`, which
  the dev server serves and resolves.
- `dist/maplibre-worker.js` (from `src/maplibre-worker.ts`) is 138 bytes: it
  imports MapLibre's worker as a bare specifier. No code references it.
  `maplibre-gl` MUST stay external for it. Never add `deps.alwaysBundle` for
  it again.
- `dependencies['maplibre-gl']` is a caret range (same in `jsr.json`). Never
  pin an exact version: it gives an app on another release a second copy. Do
  not raise the floor without need.
- `pnpm run verify:worker` (CI and `prepublishOnly`) fails when `dist` holds
  MapLibre worker code, when the package reference is not in
  bundler-detectable syntax, or when `dist` references the worker entry.
- After a change here, test a packed tarball in real apps: Vite 8 and Vite 7
  (dev and build, npm and pnpm), Nuxt (dev and build), webpack 5, rspack, and
  an import map. Count the worker files in each build: there must be one.
  Unit tests cannot show a bundler bug.

---

## Adding a New Component

### 1. Create Component Directory

```bash
mkdir -p src/layers/deckgl/new-layer
```

### 2. Create Vue Component

```bash
# src/layers/deckgl/new-layer/VLayerDeckglNew.vue
```

### 3. Create Index Export

```typescript
// src/layers/deckgl/new-layer/index.ts
export { default as VLayerDeckglNew } from './VLayerDeckglNew.vue';
```

### 4. Add to Main Exports

```typescript
// src/index.ts
export { VLayerDeckglNew } from './layers/deckgl/new-layer';
```

### 5. Add Tests

```bash
# test/layers/deckgl-new.test.ts
```

---

## AI Assistant Pre-Flight Checklist

Before every code change:

1. **Am I using Vue 3 Composition API?**
   - [ ] `<script setup lang="ts">` syntax?
   - [ ] Proper imports from 'vue'?

2. **Am I accessing the map correctly?**
   - [ ] Using `injectMap()` utility?
   - [ ] NOT prop drilling the map instance?

3. **Am I handling lifecycle?**
   - [ ] `onMounted` to add layer/control?
   - [ ] `onUnmounted` to remove layer/control?

4. **Am I using TypeScript properly?**
   - [ ] Props interface defined?
   - [ ] Emits typed?
   - [ ] No `any` types?

5. **Am I following file structure?**
   - [ ] Component in correct directory?
   - [ ] index.ts export created?
   - [ ] Added to main src/index.ts?

6. **Am I using deck.gl pattern for deck.gl layers?**
   - [ ] Using `useDeckOverlay` composable?
   - [ ] Proper layer ID management?

### Preferred Patterns

1. **Use Composition API** with `<script setup>`
2. **Use `injectMap()`** for map access
3. **Handle cleanup** in `onUnmounted`
4. **Type everything** - props, emits, refs
5. **Use `withDefaults`** for optional props
6. **Export from index.ts** at each level
7. **Write tests** for new components

---

**Last Updated:** 2026-05-12
**Maintainer:** GeoQL Team

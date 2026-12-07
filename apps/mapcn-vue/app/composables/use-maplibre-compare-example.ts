import type { Orientation } from '~/types/compare';

const ORIENTATIONS: Orientation[] = ['vertical', 'horizontal'];
const ORIENTATION_ACTIVE = 'border-primary bg-primary text-primary-foreground';
const ORIENTATION_IDLE = 'border-border bg-background hover:bg-muted';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import * as maplibregl from 'maplibre-gl';
                  import { Compare } from '@geoql/maplibre-gl-compare';
                  import '@geoql/maplibre-gl-compare/style.css';

                  const containerRef = ref<HTMLDivElement | null>(null);
                  const beforeRef = ref<HTMLDivElement | null>(null);
                  const afterRef = ref<HTMLDivElement | null>(null);

                  onMounted(() => {
                  const beforeMap = new maplibregl.Map({
                    container: beforeRef.value!,
                    style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
                    center: [-74.006, 40.7128],
                    zoom: 12,
                  });

                  const afterMap = new maplibregl.Map({
                    container: afterRef.value!,
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-74.006, 40.7128],
                    zoom: 12,
                  });

                  const compare = new Compare(beforeMap, afterMap, containerRef.value!, {
                    orientation: 'vertical',
                    theme: 'system',
                  });

                  onUnmounted(() => {
                    compare.remove();
                    beforeMap.remove();
                    afterMap.remove();
                  });
                  });
                </script>

                <template>
                  <div ref="containerRef" class="relative h-125 w-full">
                    <div ref="beforeRef" class="absolute inset-0" />
                    <div ref="afterRef" class="absolute inset-0" />
                  </div>
                </template>`;

export function useMaplibreCompareExample() {
  const orientation = ref<Orientation>('vertical');

  function getOrientationClass(opt: Orientation): string {
    return orientation.value === opt ? ORIENTATION_ACTIVE : ORIENTATION_IDLE;
  }

  return {
    orientation,
    orientations: ORIENTATIONS,
    getOrientationClass,
    codeExample: CODE_EXAMPLE,
  };
}

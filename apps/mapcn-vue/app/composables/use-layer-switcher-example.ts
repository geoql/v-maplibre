import type { MapStyle } from '~/types/layer-switcher';

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { ref, computed } from 'vue';
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';

                  const mapStyles = [
                  { id: 'positron', name: 'Light', url: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json' },
                  { id: 'dark-matter', name: 'Dark', url: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json' },
                  { id: 'voyager', name: 'Voyager', url: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json' },
                  ];

                  const currentStyleId = ref('positron');
                  const currentStyle = computed(() => mapStyles.find(s => s.id === currentStyleId.value));

                  const mapOptions = computed(() => ({
                  style: currentStyle.value.url,
                  center: [-74.006, 40.7128],
                  zoom: 12,
                  }));

                  function selectStyle(style) {
                  currentStyleId.value = style.id;
                  }
                </script>

                <template>
                  <div class="relative">
                    <VMap :key="currentStyleId" :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                    </VMap>

                    <!-- Layer Switcher Control -->
                    <div class="absolute bottom-4 left-4 z-10">
                      <div class="flex flex-col gap-1 rounded-lg bg-background/95 p-1 shadow-lg border">
                        <button
                          v-for="style in mapStyles"
                          :key="style.id"
                          class="px-3 py-1.5 rounded text-sm"
                          :class="currentStyleId === style.id ? 'bg-primary text-white' : 'hover:bg-muted'"
                          @click="selectStyle(style)"
                        >
                          {{ style.name }}
                        </button>
                      </div>
                    </div>
                  </div>
                </template>`;

export function useLayerSwitcherExample() {
  const config = useRuntimeConfig();
  const mapsguruApiKey = config.public.mapsguruApiKey;

  // Style definitions with maps.guru URLs (API key from runtime config)
  const mapStyles = computed<MapStyle[]>(() => [
    {
      id: 'light',
      name: 'Light',
      url: `https://maps.guru/api/v1/styles/standard/light/style.json?key=${mapsguruApiKey}`,
      icon: 'lucide:sun',
    },
    {
      id: 'dark',
      name: 'Dark',
      url: `https://maps.guru/api/v1/styles/standard/dark/style.json?key=${mapsguruApiKey}`,
      icon: 'lucide:moon',
    },

    {
      id: 'vintage',
      name: 'Vintage',
      url: `https://maps.guru/api/v1/styles/standard/vintage/style.json?key=${mapsguruApiKey}`,
      icon: 'lucide:scroll',
    },
    {
      id: 'minimal',
      name: 'Minimal',
      url: `https://maps.guru/api/v1/styles/standard/minimal/style.json?key=${mapsguruApiKey}`,
      icon: 'lucide:minimize-2',
    },
    {
      id: 'grayscale',
      name: 'Grayscale',
      url: `https://maps.guru/api/v1/styles/standard/grayscale/style.json?key=${mapsguruApiKey}`,
      icon: 'lucide:contrast',
    },
    {
      id: 'high-contrast',
      name: 'High Contrast',
      url: `https://maps.guru/api/v1/styles/standard/high_contrast/style.json?key=${mapsguruApiKey}`,
      icon: 'lucide:eye',
    },
  ]);

  const currentStyleId = ref('light');

  const currentStyle = computed(() => {
    const found = mapStyles.value.find((s) => s.id === currentStyleId.value);
    // Always return a valid style - default to first if not found
    return found ?? mapStyles.value[0]!;
  });

  function selectStyle(style: MapStyle): void {
    currentStyleId.value = style.id;
  }

  return {
    mapStyles,
    currentStyleId,
    currentStyle,
    selectStyle,
    codeExample: CODE_EXAMPLE,
  };
}

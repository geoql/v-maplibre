import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { TaxiTripDatum } from '~/types/deckgl-trips';

const DATA_URL =
  'https://raw.githubusercontent.com/visgl/deck.gl-data/master/examples/trips/trips-v7.json';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 'vendor-0', label: 'Vendor 0', color: '#fd805d' },
  { value: 'vendor-1', label: 'Vendor 1', color: '#17b8be' },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VLayerDeckglTrips } from '@geoql/v-maplibre/deck.gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-nolabels-gl-style/style.json',
                  center: [-74.0, 40.72],
                  zoom: 12,
                  pitch: 45,
                  };

                  // Fetch trip data with path coordinates and timestamps
                  const tripsData = await fetch(DATA_URL).then(r => r.json());

                  // Animation loop updates currentTime
                  const currentTime = ref(0);
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VLayerDeckglTrips
                      id="trips"
                      :data="tripsData"
                      :get-path="(d) => d.path"
                      :get-timestamps="(d) => d.timestamps"
                      :get-color="(d) => d.vendor === 0 ? [253, 128, 93] : [23, 184, 190]"
                      :current-time="currentTime"
                      :trail-length="180"
                      :width-min-pixels="3"
                      :cap-rounded="true"
                      :joint-rounded="true"
                    />
                  </VMap>
                </template>`;

export function useTripsExample() {
  const tripsData = ref<TaxiTripDatum[]>([]);
  const currentTime = ref(0);
  const loopLength = 1800;
  const animationSpeed = 30;
  let animationFrame: number | null = null;
  let lastTime = 0;

  const animate = (timestamp: number) => {
    if (!lastTime) lastTime = timestamp;
    const delta = timestamp - lastTime;
    lastTime = timestamp;

    currentTime.value =
      (currentTime.value + (delta / 1000) * animationSpeed) % loopLength;
    animationFrame = requestAnimationFrame(animate);
  };

  onMounted(async () => {
    try {
      const response = await fetch(DATA_URL);
      const data: TaxiTripDatum[] = await response.json();
      const step = Math.floor(data.length / 100);
      tripsData.value = data.filter((_, i) => i % step === 0).slice(0, 100);
    } catch (error) {
      console.error('Failed to fetch trips data:', error);
    }

    animationFrame = requestAnimationFrame(animate);
  });

  onUnmounted(() => {
    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
    }
  });

  const getPath = (d: unknown) => (d as TaxiTripDatum).path;
  const getTimestamps = (d: unknown) => (d as TaxiTripDatum).timestamps;
  const getColor = (d: unknown): [number, number, number] =>
    (d as TaxiTripDatum).vendor === 0 ? [253, 128, 93] : [23, 184, 190];

  return {
    tripsData,
    currentTime,
    getPath,
    getTimestamps,
    getColor,
    legendItems: LEGEND_ITEMS,
    codeExample: CODE_EXAMPLE,
  };
}

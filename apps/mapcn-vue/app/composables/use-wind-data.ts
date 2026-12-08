import type { WindDataPoint, ColorStop } from '@geoql/v-maplibre/wind';
import { createWindDataFromOpenWeatherMap } from 'maplibre-gl-wind';
import type { WindGridResponse } from '~/types/wind';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                import { ref, onMounted } from 'vue';
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerWindParticle } from '@geoql/v-maplibre/wind';
                import type { WindDataPoint, ColorStop } from '@geoql/v-maplibre/wind';
                import { createWindDataFromOpenWeatherMap } from 'maplibre-gl-wind';

                const windData = ref<WindDataPoint[]>([]);

                const colorRamp: ColorStop[] = [
                [0.0, [59, 130, 189, 255]],
                [0.2, [171, 221, 164, 255]],
                [0.4, [254, 224, 139, 255]],
                [0.6, [244, 109, 67, 255]],
                [1.0, [213, 62, 79, 255]],
                ];

                const generateGridPoints = () => {
                const points = [];
                for (let lat = -60; lat <= 60; lat += 20) {
                  for (let lon = -180; lon < 180; lon += 30) {
                    points.push({ lat, lon });
                  }
                }
                return points;
                };

                const fetchWindData = async () => {
                const gridPoints = generateGridPoints();
                const apiKey = 'YOUR_OPENWEATHERMAP_API_KEY';

                const responses = await Promise.all(
                  gridPoints.map(({ lat, lon }) =>
                    fetch(\`https://api.openweathermap.org/data/2.5/weather?lat=\${lat}&lon=\${lon}&appid=\${apiKey}\`)
                      .then(r => r.json())
                  )
                );

                windData.value = createWindDataFromOpenWeatherMap(responses);
                };

                onMounted(() => {
                fetchWindData();
                setInterval(fetchWindData, 60 * 60 * 1000);
                });
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VLayerWindParticle
                    v-if="windData.length > 0"
                    id="wind-particles"
                    :wind-data="windData"
                    :num-particles="8192"
                    :max-age="30"
                    :speed-factor="50"
                    :color-ramp="colorRamp"
                    :speed-range="[0, 30]"
                  />
                  <VControlNavigation position="top-right" />
                </VMap>
              </template>`;

export function useWindData() {
  const isLoading = ref(true);
  const error = ref<string | null>(null);
  const windData = ref<WindDataPoint[]>([]);
  const lastUpdated = ref<Date | null>(null);
  const refreshInterval = ref<ReturnType<typeof setInterval> | null>(null);

  const colorRamp: ColorStop[] = [
    [0.0, [59, 130, 189, 255]],
    [0.1, [102, 194, 165, 255]],
    [0.2, [171, 221, 164, 255]],
    [0.3, [230, 245, 152, 255]],
    [0.4, [254, 224, 139, 255]],
    [0.5, [253, 174, 97, 255]],
    [0.6, [244, 109, 67, 255]],
    [1.0, [213, 62, 79, 255]],
  ];

  // The server keeps the weather of a fixed grid of points and refreshes it
  // on a schedule (/api/weather). The page makes one call, and the key of the
  // weather service stays on the server.
  async function fetchWindData(): Promise<void> {
    try {
      isLoading.value = true;
      error.value = null;

      const { points, updatedAt } = await apiFetch<WindGridResponse>(
        '/api/weather',
        { query: { grid: 'wind' } },
      );

      windData.value = createWindDataFromOpenWeatherMap(points);
      lastUpdated.value = updatedAt === null ? null : new Date(updatedAt);
      isLoading.value = false;
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'Failed to fetch wind data';
      isLoading.value = false;
    }
  }

  function startAutoRefresh(): void {
    refreshInterval.value = setInterval(
      () => {
        fetchWindData();
      },
      60 * 60 * 1000,
    );
  }

  function stopAutoRefresh(): void {
    if (refreshInterval.value) {
      clearInterval(refreshInterval.value);
      refreshInterval.value = null;
    }
  }

  function handleWindLoaded(): void {
    console.log('Wind layer loaded with', windData.value.length, 'data points');
  }

  function handleWindError(err: Error): void {
    error.value = err.message;
    console.error('Wind layer error:', err);
  }

  return {
    isLoading,
    error,
    windData,
    lastUpdated,
    colorRamp,
    fetchWindData,
    startAutoRefresh,
    stopAutoRefresh,
    handleWindLoaded,
    handleWindError,
    codeExample: CODE_EXAMPLE,
  };
}

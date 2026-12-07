import type { Map, CustomLayerInterface } from 'maplibre-gl';
import { MaplibreInterpolateHeatmapLayer } from 'maplibre-gl-interpolate-heatmap';
import type { WeatherPoint } from '~/types/interpolate-heatmap';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { VMap, VControlNavigation, VControlLegend } from '@geoql/v-maplibre';
                  import { MaplibreInterpolateHeatmapLayer } from 'maplibre-gl-interpolate-heatmap';
                  import type { Map } from 'maplibre-gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
                  center: [0, 20],
                  zoom: 1.5,
                  };

                  // Temperature gradient legend
                  const temperatureLegend = {
                  min: -30,
                  max: 40,
                  colors: ['#00008B', '#0000FF', '#00FFFF', '#00FF00', '#FFFF00', '#FF0000'],
                  stops: [-30, -10, 5, 15, 25, 40],
                  minLabel: '-30°C',
                  maxLabel: '40°C',
                  };

                  const generatePoints = () => {
                  const points = [];
                  const n = 10;
                  for (let i = 0; i < n; i++) {
                    for (let j = 0; j < n; j++) {
                      points.push({
                        lat: -80 + (i * 160) / n,
                        lon: -180 + (j * 360) / n,
                        val: 0,
                      });
                    }
                  }
                  return points;
                  };

                  const onMapLoaded = async (map: Map) => {
                  const points = generatePoints();

                  const baseUrl = 'https://api.openweathermap.org/data/2.5/weather?units=metric';
                  const apiKey = 'YOUR_API_KEY';

                  const weathers = await Promise.all(
                    points.map(({ lat, lon }) =>
                      fetch(\`\${baseUrl}&lat=\${lat}&lon=\${lon}&appid=\${apiKey}\`).then(r => r.json())
                    )
                  );

                  points.forEach((point, i) => {
                    point.val = weathers[i]?.main?.temp ?? 0;
                  });

                  const layer = new MaplibreInterpolateHeatmapLayer({
                    id: 'temperature',
                    data: points,
                  });

                  map.addLayer(layer);
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full" @loaded="onMapLoaded">
                    <VControlNavigation position="top-right" />
                    <VControlLegend
                      :layer-ids="['temperature']"
                      type="gradient"
                      :items="[temperatureLegend]"
                      title="Temperature"
                      position="bottom-left"
                      :interactive="false"
                    />
                  </VMap>
                </template>`;

export function useInterpolateHeatmap() {
  const config = useRuntimeConfig();
  const isLoading = ref(true);
  const error = ref<string | null>(null);

  function generatePoints(): WeatherPoint[] {
    const startingLatitude = -80;
    const startingLongitude = -180;
    const endingLatitude = 80;
    const endingLongitude = 180;
    const n = 10;
    const points: WeatherPoint[] = [];

    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        points.push({
          lat: startingLatitude + (i * (endingLatitude - startingLatitude)) / n,
          lon:
            startingLongitude + (j * (endingLongitude - startingLongitude)) / n,
          val: 0,
        });
      }
    }
    return points;
  }

  async function onMapLoaded(map: Map): Promise<void> {
    try {
      const points = generatePoints();

      const baseUrl =
        'https://api.openweathermap.org/data/2.5/weather?units=metric';
      const apiKey = config.public.openweathermapApiKey;

      const urls = points.map(
        ({ lat, lon }) => `${baseUrl}&lat=${lat}&lon=${lon}&appid=${apiKey}`,
      );

      const weathers = await Promise.all(
        urls.map(async (url) => {
          const response = await fetch(url);
          return response.json();
        }),
      );

      points.forEach((point, index) => {
        const weather = weathers.at(index);
        point.val = weather?.main?.temp ?? 0;
      });

      const layer = new MaplibreInterpolateHeatmapLayer({
        id: 'interpolate-temperature',
        data: points,
      });

      map.addLayer(layer as unknown as CustomLayerInterface);
      isLoading.value = false;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to load data';
      isLoading.value = false;
    }
  }

  return {
    isLoading,
    error,
    codeExample: CODE_EXAMPLE,
    onMapLoaded,
  };
}

import type { Map as MaplibreMap } from 'maplibre-gl';
import type { CityLocation, FlytoAnimationType } from '~/types/maplibre-flyto';

const NEW_YORK: CityLocation = {
  name: 'New York',
  coordinates: [-74.006, 40.7128],
  zoom: 12,
};

const CITIES: CityLocation[] = [
  NEW_YORK,
  {
    name: 'Paris',
    coordinates: [2.3522, 48.8566],
    zoom: 13,
    pitch: 45,
    bearing: 30,
  },
  { name: 'Tokyo', coordinates: [139.6917, 35.6895], zoom: 11 },
  {
    name: 'Sydney',
    coordinates: [151.2093, -33.8688],
    zoom: 12,
    pitch: 60,
    bearing: -45,
  },
  { name: 'Rio de Janeiro', coordinates: [-43.1729, -22.9068], zoom: 11 },
  {
    name: 'Dubai',
    coordinates: [55.2708, 25.2048],
    zoom: 13,
    pitch: 50,
    bearing: 120,
  },
];

const CODE_EXAMPLE = `<script setup lang="ts">
                    import { shallowRef } from 'vue';
                    import type { Map } from 'maplibre-gl';
                    import { VMap, VControlNavigation, VMarker } from '@geoql/v-maplibre';

                    const mapRef = shallowRef<Map | null>(null);
                    const cities = [
                    { name: 'New York', coordinates: [-74.006, 40.7128], zoom: 12 },
                    { name: 'Paris', coordinates: [2.3522, 48.8566], zoom: 13, pitch: 45, bearing: 30 },
                    { name: 'Tokyo', coordinates: [139.6917, 35.6895], zoom: 11 },
                    ];

                    function handleMapLoad(map: Map) {
                    mapRef.value = map;
                    }

                    function flyToCity(city) {
                    if (!mapRef.value) return;
                    mapRef.value.flyTo({
                      center: city.coordinates,
                      zoom: city.zoom,
                      pitch: city.pitch ?? 0,
                      bearing: city.bearing ?? 0,
                      duration: 2000,
                    });
                    }
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full" @loaded="handleMapLoad">
                      <VControlNavigation position="top-right" />
                      <VMarker
                        v-for="city in cities"
                        :key="city.name"
                        :coordinates="city.coordinates"
                      />
                    </VMap>
                    <div class="flex gap-2 mt-4">
                      <button
                        v-for="city in cities"
                        :key="city.name"
                        class="btn"
                        @click="flyToCity(city)"
                      >
                        {{ city.name }}
                      </button>
                    </div>
                  </template>`;

export function useMaplibreFlytoExample() {
  const mapRef = shallowRef<MaplibreMap | null>(null);
  const currentCity = ref<CityLocation>(NEW_YORK);
  const animationType = ref<FlytoAnimationType>('flyTo');
  const duration = ref(2000);

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;
  }

  function flyToCity(city: CityLocation): void {
    if (!mapRef.value) return;
    currentCity.value = city;

    const options = {
      center: city.coordinates,
      zoom: city.zoom,
      pitch: city.pitch ?? 0,
      bearing: city.bearing ?? 0,
      duration: duration.value,
    };

    switch (animationType.value) {
      case 'flyTo':
        mapRef.value.flyTo(options);
        break;
      case 'easeTo':
        mapRef.value.easeTo(options);
        break;
      case 'jumpTo':
        mapRef.value.jumpTo({
          center: city.coordinates,
          zoom: city.zoom,
          pitch: city.pitch ?? 0,
          bearing: city.bearing ?? 0,
        });
        break;
    }
  }

  function resetView(): void {
    if (!mapRef.value) return;
    mapRef.value.flyTo({
      center: [-74.006, 40.7128],
      zoom: 2,
      pitch: 0,
      bearing: 0,
      duration: 1500,
    });
  }

  return {
    cities: CITIES,
    currentCity,
    animationType,
    duration,
    handleMapLoad,
    flyToCity,
    resetView,
    codeExample: CODE_EXAMPLE,
  };
}

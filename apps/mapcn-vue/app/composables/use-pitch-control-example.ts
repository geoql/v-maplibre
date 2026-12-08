import type { Map as MaplibreMap, SkySpecification } from 'maplibre-gl';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { ref, shallowRef } from 'vue';
                  import type { Map } from 'maplibre-gl';
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';

                  const mapRef = shallowRef<Map | null>(null);
                  const pitch = ref(45);
                  const bearing = ref(0);

                  function handleMapLoad(map: Map) {
                  mapRef.value = map;

                  // Sync controls with map gestures
                  map.on('pitchend', () => pitch.value = Math.round(map.getPitch()));
                  map.on('rotate', () => bearing.value = Math.round(map.getBearing()));
                  }

                  function updatePitch(value: number) {
                  pitch.value = value;
                  mapRef.value?.easeTo({ pitch: value, duration: 300 });
                  }

                  function updateBearing(value: number) {
                  bearing.value = value;
                  mapRef.value?.easeTo({ bearing: value, duration: 300 });
                  }

                  function resetView() {
                  pitch.value = 0;
                  bearing.value = 0;
                  mapRef.value?.easeTo({ pitch: 0, bearing: 0, duration: 500 });
                  }
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full" @loaded="handleMapLoad">
                    <VControlNavigation position="top-right" />
                  </VMap>

                  <div class="controls mt-4">
                    <label>Pitch: {{ pitch }}°</label>
                    <input type="range" :value="pitch" min="0" max="85" @input="updatePitch" />

                    <label>Bearing: {{ bearing }}°</label>
                    <input type="range" :value="bearing" min="-180" max="180" @input="updateBearing" />

                    <button @click="resetView">Reset</button>
                  </div>
                </template>`;

export function usePitchControlExample() {
  const { mapStyle, colorMode } = useMapStyle();
  const mapId = useId();
  const mapRef = shallowRef<MaplibreMap | null>(null);

  const pitch = ref(45);
  const bearing = ref(0);
  const zoom = ref(15);

  const mapOptions = computed(() => ({
    container: `pitch-control-map-${mapId}`,
    style: mapStyle.value,
    center: [-74.006, 40.7128] as [number, number],
    zoom: 15,
    pitch: pitch.value,
    bearing: bearing.value,
    maxPitch: 85,
  }));

  // The sky fills the area above the horizon when the map is tilted.
  const sky = computed<SkySpecification>(() =>
    colorMode.value === 'dark'
      ? {
          'sky-color': '#1a1a2e',
          'horizon-color': '#16213e',
          'fog-color': '#0f0f1a',
        }
      : {
          'sky-color': '#87ceeb',
          'horizon-color': '#b4d7e8',
          'fog-color': '#e0f0ff',
        },
  );

  function handleMapLoad(map: MaplibreMap): void {
    mapRef.value = map;

    // Sync map state with our controls on map events
    map.on('pitchend', () => {
      pitch.value = Math.round(map.getPitch());
    });
    map.on('rotate', () => {
      bearing.value = Math.round(map.getBearing());
    });
    map.on('zoomend', () => {
      zoom.value = Math.round(map.getZoom() * 10) / 10;
    });
  }

  /** Forward the first thumb value of a slider update, if present. */
  function onFirst(value: number[] | undefined, apply: (n: number) => void) {
    const first = value?.[0];
    if (first !== undefined) apply(first);
  }

  function updatePitch(value: number): void {
    pitch.value = value;
    if (mapRef.value) {
      mapRef.value.easeTo({ pitch: value, duration: 300 });
    }
  }

  function updateBearing(value: number): void {
    bearing.value = value;
    if (mapRef.value) {
      mapRef.value.easeTo({ bearing: value, duration: 300 });
    }
  }

  function updateZoom(value: number): void {
    zoom.value = value;
    if (mapRef.value) {
      mapRef.value.easeTo({ zoom: value, duration: 300 });
    }
  }

  function resetView(): void {
    pitch.value = 0;
    bearing.value = 0;
    zoom.value = 15;
    if (mapRef.value) {
      mapRef.value.easeTo({
        pitch: 0,
        bearing: 0,
        zoom: 15,
        duration: 500,
      });
    }
  }

  function set3DView(): void {
    pitch.value = 60;
    bearing.value = -30;
    zoom.value = 16;
    if (mapRef.value) {
      mapRef.value.easeTo({
        pitch: 60,
        bearing: -30,
        zoom: 16,
        duration: 500,
      });
    }
  }

  function setBirdsEye(): void {
    pitch.value = 85;
    bearing.value = 45;
    zoom.value = 17;
    if (mapRef.value) {
      mapRef.value.easeTo({
        pitch: 85,
        bearing: 45,
        zoom: 17,
        duration: 500,
      });
    }
  }

  function handlePitchSlider(value: number[] | undefined): void {
    onFirst(value, updatePitch);
  }

  function handleBearingSlider(value: number[] | undefined): void {
    onFirst(value, updateBearing);
  }

  function handleZoomSlider(value: number[] | undefined): void {
    onFirst(value, updateZoom);
  }

  return {
    mapStyle,
    mapOptions,
    sky,
    pitch,
    bearing,
    zoom,
    handleMapLoad,
    resetView,
    set3DView,
    setBirdsEye,
    handlePitchSlider,
    handleBearingSlider,
    handleZoomSlider,
    codeExample: CODE_EXAMPLE,
  };
}

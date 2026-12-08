import type { Map, GeoJSONSource, LngLatLike } from 'maplibre-gl';

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                  import { ref, shallowRef } from 'vue';
                  import { VMap, VLayerMaplibreCluster, VControlNavigation, VPopup } from '@geoql/v-maplibre';
                  import type { Map, GeoJSONSource, LngLatLike } from 'maplibre-gl';

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-74.006, 40.7128],
                  zoom: 10,
                  };

                  const pointsData = { type: 'FeatureCollection', features: [...] };

                  const mapRef = shallowRef<Map | null>(null);
                  const showPopup = ref(false);
                  const popupCoordinates = ref<LngLatLike>([-74.006, 40.7128]);
                  const popupContent = ref<{ id: number } | null>(null);

                  const handleClusterClick = async (event) => {
                  if (!mapRef.value || !event.features[0]) return;
                  const feature = event.features[0];
                  const clusterId = feature.properties?.cluster_id;
                  const source = mapRef.value.getSource('cluster-source') as GeoJSONSource;
                  const zoom = await source.getClusterExpansionZoom(clusterId);
                  mapRef.value?.easeTo({
                    center: feature.geometry.coordinates,
                    zoom: zoom ?? 14,
                    duration: 500,
                  });
                  };

                  const handlePointClick = (event) => {
                  if (!event.features[0]) return;
                  const feature = event.features[0];
                  popupCoordinates.value = feature.geometry.coordinates;
                  popupContent.value = { id: feature.properties?.id ?? 0 };
                  showPopup.value = true;
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-full w-full" @loaded="(map) => mapRef = map">
                    <VControlNavigation position="top-right" />
                    <VLayerMaplibreCluster
                      source-id="cluster-source"
                      base-layer-id="clusters"
                      :source="{ type: 'geojson', data: pointsData }"
                      :cluster-paint="{ colors: ['#10b981', '#059669', '#047857'], radii: [15, 22, 30] }"
                      :unclustered-paint="{ color: '#10b981', radius: 5 }"
                      :text-paint="{ color: '#ffffff', font: ['Noto Sans Medium'], size: 12 }"
                      @cluster-click="handleClusterClick"
                      @point-click="handlePointClick"
                    />
                    <VPopup
                      v-if="showPopup && popupContent"
                      :coordinates="popupCoordinates"
                      :options="{ closeButton: true }"
                      @close="showPopup = false"
                    >
                      <div class="p-2">Point #{{ popupContent.id }}</div>
                    </VPopup>
                  </VMap>
                </template>`;

export function useClusterData() {
  const mapRef = shallowRef<Map | null>(null);
  const showPopup = ref(false);
  const popupCoordinates = ref<LngLatLike>([-74.006, 40.7128]);
  const popupContent = ref<{ id: number } | null>(null);

  function generatePoints(): GeoJSON.FeatureCollection {
    const features: GeoJSON.Feature[] = [];
    for (let i = 0; i < 500; i++) {
      features.push({
        type: 'Feature',
        properties: { id: i },
        geometry: {
          type: 'Point',
          coordinates: [
            -74.006 + (Math.random() - 0.5) * 0.3,
            40.7128 + (Math.random() - 0.5) * 0.2,
          ],
        },
      });
    }
    return { type: 'FeatureCollection', features };
  }

  function onMapLoaded(map: Map): void {
    mapRef.value = map;

    map.on('click', (e) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ['clusters-clusters', 'clusters-unclustered-point'],
      });
      if (features.length === 0) {
        showPopup.value = false;
      }
    });
  }

  async function handleClusterClick(event: {
    features: GeoJSON.Feature[];
    coordinates: { lng: number; lat: number };
  }): Promise<void> {
    showPopup.value = false;

    if (!mapRef.value || !event.features[0]) return;

    const feature = event.features[0];
    const clusterId = feature.properties?.cluster_id;
    const source = mapRef.value.getSource('cluster-source') as GeoJSONSource;

    const geometry = feature.geometry as GeoJSON.Point;
    const clusterCenter = geometry.coordinates as [number, number];

    if (source && clusterId !== undefined) {
      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);
        mapRef.value?.easeTo({
          center: clusterCenter,
          zoom: zoom ?? 14,
          duration: 500,
        });
      } catch (err) {
        console.error('Error getting cluster expansion zoom:', err);
      }
    }
  }

  async function handlePointClick(event: {
    features: GeoJSON.Feature[];
    coordinates: { lng: number; lat: number };
  }): Promise<void> {
    if (!mapRef.value || !event.features[0]) return;

    const feature = event.features[0];
    const geometry = feature.geometry as GeoJSON.Point;
    const pointCenter = geometry.coordinates as [number, number];

    showPopup.value = false;
    await nextTick();

    popupCoordinates.value = pointCenter;
    popupContent.value = { id: feature.properties?.id ?? 0 };
    showPopup.value = true;
  }

  return {
    mapRef,
    showPopup,
    popupCoordinates,
    popupContent,
    generatePoints,
    onMapLoaded,
    handleClusterClick,
    handlePointClick,
    codeExample: CODE_EXAMPLE,
  };
}

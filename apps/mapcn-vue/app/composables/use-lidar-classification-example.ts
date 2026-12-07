import type { CategoryLegendItem } from '@geoql/v-maplibre';
import type { LidarControlOptions } from '@geoql/v-maplibre/lidar';

const LEGEND_ITEMS: CategoryLegendItem[] = [
  { value: 2, label: 'Ground', color: '#a87832' },
  { value: 3, label: 'Low Vegetation', color: '#4caf50' },
  { value: 4, label: 'Medium Vegetation', color: '#8bc34a' },
  { value: 5, label: 'High Vegetation', color: '#2e7d32' },
  { value: 6, label: 'Building', color: '#f44336' },
  { value: 9, label: 'Water', color: '#2196f3' },
];

// Autzen dataset has classification data
const COPC_URL =
  'https://s3.amazonaws.com/hobu-lidar/autzen-classified.copc.laz';

const LIDAR_OPTIONS: LidarControlOptions = {
  collapsed: false,
  pointSize: 2,
  colorScheme: 'classification',
  pickable: true,
  autoZoom: true,
};

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { ref } from 'vue';
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VControlLidar } from '@geoql/v-maplibre/lidar';
                    import 'maplibre-gl-lidar/style.css';

                    const lidarRef = ref<InstanceType<typeof VControlLidar> | null>(null);

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-123.075, 44.05],
                    zoom: 14,
                    pitch: 60,
                    maxPitch: 85,
                    };

                    const lidarOptions = {
                    collapsed: false,
                    pointSize: 2,
                    colorScheme: 'classification', // Use classification color scheme
                    pickable: true,
                    autoZoom: true,
                    };

                    const copcUrl = 'https://s3.amazonaws.com/hobu-lidar/autzen-classified.copc.laz';

                    // Programmatic classification control
                    const showOnlyBuildings = () => {
                    lidarRef.value?.hideAllClassifications();
                    lidarRef.value?.setClassificationVisibility(6, true); // Building
                    };

                    const showOnlyGround = () => {
                    lidarRef.value?.hideAllClassifications();
                    lidarRef.value?.setClassificationVisibility(2, true); // Ground
                    };

                    const showAll = () => {
                    lidarRef.value?.showAllClassifications();
                    };
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VControlLidar
                        ref="lidarRef"
                        position="top-right"
                        :options="lidarOptions"
                        :default-url="copcUrl"
                      />
                    </VMap>

                    <!-- Classification controls -->
                    <div class="mt-4 flex gap-2">
                      <button @click="showOnlyBuildings">Buildings Only</button>
                      <button @click="showOnlyGround">Ground Only</button>
                      <button @click="showAll">Show All</button>
                    </div>
                  </template>`;

export function useLidarClassificationExample() {
  return {
    legendItems: LEGEND_ITEMS,
    copcUrl: COPC_URL,
    lidarOptions: LIDAR_OPTIONS,
    codeExample: CODE_EXAMPLE,
  };
}

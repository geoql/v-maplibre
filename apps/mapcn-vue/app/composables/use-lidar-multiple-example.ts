import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { LidarControlOptions } from '@geoql/v-maplibre/lidar';
import { VControlLidar } from '@geoql/v-maplibre/lidar';

// Two datasets from different providers and formats, both loaded into the
// same viewer: an Entwine Point Tile index (Red Rocks, Colorado) and a
// Cloud-Optimized Point Cloud file (Autzen, Oregon).
const DATASETS = [
  {
    name: 'Red Rocks',
    url: 'https://na-c.entwine.io/red-rocks/ept.json',
  },
  {
    name: 'Autzen',
    url: 'https://s3.amazonaws.com/hobu-lidar/autzen-classified.copc.laz',
  },
];

const LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 0,
    max: 500,
    minLabel: 'Low',
    maxLabel: 'High',
    colors: ['#440154', '#31688e', '#35b779', '#fde725'],
  },
];

const LIDAR_OPTIONS: LidarControlOptions = {
  collapsed: false,
  pointSize: 2,
  colorScheme: 'elevation',
  pickable: true,
  autoZoom: false,
  pointBudget: 2_000_000,
};

const CODE_EXAMPLE = `<script setup lang="ts">
                  import { ref } from 'vue';
                  import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                  import { VControlLidar } from '@geoql/v-maplibre/lidar';
                  import 'maplibre-gl-lidar/style.css';

                  const lidarRef = ref<InstanceType<typeof VControlLidar> | null>(null);

                  const mapOptions = {
                  style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                  center: [-105.205048, 39.6653],
                  zoom: 15.5,
                  pitch: 45,
                  maxPitch: 85,
                  };

                  const lidarOptions = {
                  collapsed: false,
                  pointSize: 2,
                  colorScheme: 'elevation',
                  pickable: true,
                  autoZoom: false, // Don't auto-zoom to keep view stable
                  pointBudget: 2_000_000,
                  };

                  // Sample datasets
                  const datasets = [
                  {
                    name: 'Autzen',
                    url: 'https://s3.amazonaws.com/hobu-lidar/autzen-classified.copc.laz'
                  },
                  {
                    name: 'Red Rocks',
                    url: 'https://na-c.entwine.io/red-rocks/ept.json'
                  },
                  ];

                  // Load multiple datasets programmatically
                  const loadDataset = async (url: string) => {
                  await lidarRef.value?.loadPointCloud(url);
                  };

                  // The control is created asynchronously, so wait for it before
                  // handing over the dataset URLs.
                  const waitForControl = async () => {
                  for (let attempt = 0; attempt < 100; attempt++) {
                  if (lidarRef.value?.getControl()) return true;
                  await new Promise((resolve) => setTimeout(resolve, 100));
                  }
                  return false;
                  };

                  // Load them all once the control is ready
                  onMounted(async () => {
                  await waitForControl();
                  for (const dataset of datasets) {
                  await loadDataset(dataset.url);
                  }
                  });

                  // Get list of loaded point clouds
                  const getPointClouds = () => {
                  return lidarRef.value?.getPointClouds() || [];
                  };

                  // Unload a specific point cloud
                  const unloadPointCloud = (id: string) => {
                  lidarRef.value?.unloadPointCloud(id);
                  };

                  // Fly to a specific point cloud
                  const flyTo = (id: string) => {
                  lidarRef.value?.flyToPointCloud(id);
                  };
                </script>

                <template>
                  <VMap :options="mapOptions" class="h-125 w-full">
                    <VControlNavigation position="top-right" />
                    <VControlLidar
                      ref="lidarRef"
                      position="top-right"
                      :options="lidarOptions"
                      @load="(info) => console.log('Loaded:', info.pointCloud.name)"
                    />
                  </VMap>
                </template>`;

export function useLidarMultipleExample() {
  const lidarRef = ref<InstanceType<typeof VControlLidar> | null>(null);

  const handleLoad = (info: unknown) => {
    console.log('Point cloud loaded:', info);
  };

  const handleError = (error: unknown) => {
    console.error('Failed to load point cloud:', error);
  };

  // The control is created asynchronously (the maplibre-gl-lidar peer is
  // dynamically imported) and it only accepts loads once its internal
  // instance exists, so wait for it before handing over the dataset URLs.
  async function waitForControl(): Promise<boolean> {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (lidarRef.value?.getControl()) return true;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return false;
  }

  async function loadDatasets(): Promise<void> {
    if (!(await waitForControl())) {
      console.error('LiDAR control did not initialise in time');
      return;
    }
    for (const dataset of DATASETS) {
      try {
        await lidarRef.value?.loadPointCloud(dataset.url);
      } catch (error) {
        // The map went away mid-load (a gallery card scrolled out): that is a
        // cancellation, and no other dataset can load on a removed control.
        if (error instanceof Error && error.name === 'AbortError') return;
        console.error(`Failed to load ${dataset.name}:`, error);
      }
    }
  }

  onMounted(() => {
    void loadDatasets();
  });

  return {
    lidarRef,
    legendItems: LEGEND_ITEMS,
    lidarOptions: LIDAR_OPTIONS,
    handleLoad,
    handleError,
    codeExample: CODE_EXAMPLE,
  };
}

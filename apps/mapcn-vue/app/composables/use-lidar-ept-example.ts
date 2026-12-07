import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { LidarControlOptions } from '@geoql/v-maplibre/lidar';

const LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 0,
    max: 500,
    minLabel: 'Low',
    maxLabel: 'High',
    colors: ['#440154', '#31688e', '#35b779', '#fde725'],
  },
];

// Dublin, Ireland EPT dataset from Entwine
const EPT_URL = 'https://na-c.entwine.io/dublin/ept.json';

const LIDAR_OPTIONS: LidarControlOptions = {
  collapsed: false,
  pointSize: 2,
  colorScheme: 'elevation',
  pickable: true,
  autoZoom: true,
  streamingPointBudget: 5_000_000,
};

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VControlLidar } from '@geoql/v-maplibre/lidar';
                    import 'maplibre-gl-lidar/style.css';

                    const mapOptions = {
                    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                    center: [-6.26, 53.34], // Dublin, Ireland
                    zoom: 14,
                    pitch: 60,
                    maxPitch: 85,
                    };

                    const lidarOptions = {
                    collapsed: false,
                    pointSize: 2,
                    colorScheme: 'elevation',
                    pickable: true,
                    autoZoom: true,
                    streamingPointBudget: 5_000_000, // 5 million points max
                    };

                    // Dublin EPT dataset from Entwine
                    const eptUrl = 'https://na-c.entwine.io/dublin/ept.json';
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VControlLidar
                        position="top-right"
                        :options="lidarOptions"
                        :default-url="eptUrl"
                        @load="(info) => console.log('Loaded:', info)"
                        @streamingprogress="(p) => console.log('Progress:', p)"
                      />
                    </VMap>
                  </template>`;

export function useLidarEptExample() {
  return {
    legendItems: LEGEND_ITEMS,
    eptUrl: EPT_URL,
    lidarOptions: LIDAR_OPTIONS,
    codeExample: CODE_EXAMPLE,
  };
}

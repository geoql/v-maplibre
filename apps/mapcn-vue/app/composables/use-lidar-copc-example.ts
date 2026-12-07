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

const COPC_URL =
  'https://s3.amazonaws.com/hobu-lidar/autzen-classified.copc.laz';

const LIDAR_OPTIONS: LidarControlOptions = {
  collapsed: false,
  pointSize: 2,
  colorScheme: 'elevation',
  pickable: true,
  autoZoom: true,
};

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
                    import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                    import { VControlLidar } from '@geoql/v-maplibre/lidar';
                    import 'maplibre-gl-lidar/style.css';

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
                    colorScheme: 'elevation',
                    pickable: true,
                    autoZoom: true,
                    };

                    const copcUrl = 'https://s3.amazonaws.com/hobu-lidar/autzen-classified.copc.laz';
                  </script>

                  <template>
                    <VMap :options="mapOptions" class="h-125 w-full">
                      <VControlNavigation position="top-right" />
                      <VControlLidar
                        position="top-right"
                        :options="lidarOptions"
                        :default-url="copcUrl"
                        @load="(info) => console.log('Loaded:', info)"
                      />
                    </VMap>
                  </template>`;

export function useLidarCopcExample() {
  return {
    legendItems: LEGEND_ITEMS,
    copcUrl: COPC_URL,
    lidarOptions: LIDAR_OPTIONS,
    codeExample: CODE_EXAMPLE,
  };
}

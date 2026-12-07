import type { GradientLegendItem } from '@geoql/v-maplibre';
import type { PointCloudPoint } from '~/types/deckgl-point-cloud';

// Generate sample point cloud data (simulating a building scan)
function generatePointCloud(): PointCloudPoint[] {
  const points: PointCloudPoint[] = [];
  const centerLng = -122.4;
  const centerLat = 37.78;

  // Create a cube-like point cloud
  for (let x = 0; x < 20; x++) {
    for (let y = 0; y < 20; y++) {
      for (let z = 0; z < 15; z++) {
        // Only create points on the surface
        if (x === 0 || x === 19 || y === 0 || y === 19 || z === 0 || z === 14) {
          points.push({
            position: [
              centerLng + (x - 10) * 0.0001,
              centerLat + (y - 10) * 0.0001,
              z * 5,
            ],
            color: [
              Math.floor(50 + z * 10),
              Math.floor(100 + x * 7),
              Math.floor(150 + y * 5),
              255,
            ],
            normal: [0, 0, 1],
          });
        }
      }
    }
  }
  return points;
}

const POINT_CLOUD_DATA: PointCloudPoint[] = generatePointCloud();

const LEGEND_ITEMS: GradientLegendItem[] = [
  {
    min: 0,
    max: 70,
    minLabel: 'Low',
    maxLabel: 'High',
    colors: ['#326496', '#beebf5'],
  },
];

const getPosition = (d: unknown) => (d as PointCloudPoint).position;
const getColor = (d: unknown) => (d as PointCloudPoint).color;
const getNormal = (d: unknown) => (d as PointCloudPoint).normal;

const CODE_EXAMPLE = `<script setup lang="ts">
                import { VMap, VControlNavigation } from '@geoql/v-maplibre';
                import { VLayerDeckglPointCloud } from '@geoql/v-maplibre/deck.gl';

                const mapOptions = {
                style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
                center: [-122.4, 37.78],
                zoom: 15,
                pitch: 60,
                };

                interface PointData {
                position: [number, number, number];
                color: [number, number, number, number];
                normal: [number, number, number];
                }

                // Point cloud data (typically from LiDAR, photogrammetry, etc.)
                const pointCloudData: PointData[] = [
                { position: [-122.4, 37.78, 10], color: [255, 0, 0, 255], normal: [0, 0, 1] },
                { position: [-122.401, 37.781, 15], color: [0, 255, 0, 255], normal: [0, 0, 1] },
                // ... more points
                ];

                const legendItems: GradientLegendItem[] = [
                  {
                    min: 0,
                    max: 70,
                    minLabel: 'Low',
                    maxLabel: 'High',
                    colors: ['#326496', '#beebf5'],
                  },
                ];

                const getPosition = (d: unknown) => (d as PointData).position;
                const getColor = (d: unknown) => (d as PointData).color;
                const getNormal = (d: unknown) => (d as PointData).normal;
              </script>

              <template>
                <VMap :options="mapOptions" class="h-125 w-full">
                  <VControlNavigation position="top-right" />
                  <VLayerDeckglPointCloud
                    id="point-cloud-layer"
                    :data="pointCloudData"
                    :get-position="getPosition"
                    :get-color="getColor"
                    :get-normal="getNormal"
                    :point-size="3"
                    size-units="pixels"
                    :pickable="true"
                  />
                </VMap>
              </template>`;

export function useDeckglPointCloudExample() {
  return {
    pointCloudData: POINT_CLOUD_DATA,
    legendItems: LEGEND_ITEMS,
    getPosition,
    getColor,
    getNormal,
    codeExample: CODE_EXAMPLE,
  };
}

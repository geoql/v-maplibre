import type { LayerConfig } from '@geoql/v-maplibre';
import type { FeatureCollection, Polygon } from 'geojson';

const BBOX: [number, number, number, number] = [-125, 24, -66, 50];

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
    import {
      VMap,
      VControlScale,
      VControlLayerGroup,
      VLayerMaplibreCustom,
    } from '@geoql/v-maplibre';
    import type { LayerConfig } from '@geoql/v-maplibre';

    // Your custom layer (type: 'custom') and its own opacity setter.
    const field = createFieldCustomLayer('temperature-field', bbox);

    const layers: LayerConfig[] = [
      {
        id: 'temperature-field',
        title: 'Temperature (custom WebGL)',
        // MapLibre has no opacity paint property for custom layers:
        adapter: { getOpacity: field.getOpacity, setOpacity: field.setOpacity },
      },
      { id: 'field-outline', title: 'Field outline' },
    ];
  </script>

  <template>
    <VMap :options="mapOptions">
      <VControlScale position="bottom-left" />
      <!-- adds the layer, adds it again after setStyle(), removes it on unmount -->
      <VLayerMaplibreCustom :layer="field.layer" />
      <VControlLayerGroup :layers="layers" title="Layers" position="top-left" />
    </VMap>
  </template>`;

/**
 * State for the custom-layer example: a WebGL field (MapLibre custom layer)
 * and a GeoJSON outline, both listed in one VControlLayerGroup.
 */
export function useCustomLayerControl() {
  const field = createFieldCustomLayer('temperature-field', BBOX, 0.7);

  const outline: FeatureCollection<Polygon> = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [BBOX[0], BBOX[1]],
              [BBOX[2], BBOX[1]],
              [BBOX[2], BBOX[3]],
              [BBOX[0], BBOX[3]],
              [BBOX[0], BBOX[1]],
            ],
          ],
        },
      },
    ],
  };

  const layers: LayerConfig[] = [
    {
      id: 'temperature-field',
      title: 'Temperature (custom WebGL)',
      adapter: { getOpacity: field.getOpacity, setOpacity: field.setOpacity },
    },
    { id: 'field-outline', title: 'Field outline', opacity: 1 },
  ];

  return {
    layers,
    outline,
    customLayer: field.layer,
    codeExample: CODE_EXAMPLE,
  };
}

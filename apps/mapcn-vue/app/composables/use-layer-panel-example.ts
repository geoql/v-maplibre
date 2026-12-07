import { useLayerControl } from '@geoql/v-maplibre';
import type {
  GradientLegendItem,
  LayerConfig,
  LayerGroupConfig,
} from '@geoql/v-maplibre';
import type { Map as MaplibreMap, LngLatBoundsLike } from 'maplibre-gl';
import type { FeatureCollection, Point, Polygon } from 'geojson';
import type { LayerPanelDataLayersProps } from '~/types/layer-panel';

const BBOX: [number, number, number, number] = [-125, 24, -66, 50];
const CITIES: Array<[string, number, number]> = [
  ['Seattle', -122.33, 47.61],
  ['Denver', -104.99, 39.74],
  ['Chicago', -87.63, 41.88],
  ['Atlanta', -84.39, 33.75],
  ['New York', -74.01, 40.71],
];

/** Where "Zoom to layer" goes, per layer id. */
const BOUNDS: Record<string, LngLatBoundsLike> = {
  'temperature-field': [BBOX[0], BBOX[1], BBOX[2], BBOX[3]],
  'field-outline': [BBOX[0], BBOX[1], BBOX[2], BBOX[3]],
  cities: [-123, 33, -73, 48],
};

/** The code sample that the example page shows. */
const CODE_EXAMPLE = `<script setup lang="ts">
    import { VMap, VMapPanel, VControlLayerGroup, VControlLegend, useLayerControl } from '@geoql/v-maplibre';

    const map = shallowRef(null); // set from @loaded
    const groups = [{ id: 'weather', title: 'Weather' }, { id: 'reference', title: 'Reference' }];
    const layers = ref([
      { id: 'temperature-field', title: 'Temperature', group: 'weather', adapter },
      { id: 'field-outline', title: 'Forecast area', group: 'weather' },
      { id: 'cities', title: 'Cities', group: 'reference' },
    ]);
    // One state for the list, the legend and your own buttons.
    const control = useLayerControl({ layers, groups, map });
  </script>

  <template>
    <VMap :options="mapOptions" @loaded="map = $event">…</VMap>
    <VMapPanel title="Layers">
      <VControlLayerGroup :control="control" position="inline">
        <template #layer-actions="{ layer, showOnly }">
          <MyMenu @zoom="zoomTo(layer.id)" @only="showOnly" />
        </template>
      </VControlLayerGroup>
      <!-- dims when the Weather group is hidden -->
      <VControlLegend :control="control" :layer-ids="['temperature-field']"
        type="gradient" :items="legend" position="inline" />
    </VMapPanel>
  </template>`;

/**
 * State for the layer-panel example: one `useLayerControl` drives the layer
 * list and the legend, both rendered inside a panel outside the map.
 */
export function useLayerPanelExample() {
  const map = shallowRef<MaplibreMap | null>(null);
  const field = createFieldCustomLayer('temperature-field', BBOX, 0.7);

  const groups: LayerGroupConfig[] = [
    { id: 'weather', title: 'Weather' },
    { id: 'reference', title: 'Reference' },
  ];
  const layers = ref<LayerConfig[]>([
    {
      id: 'temperature-field',
      title: 'Temperature',
      group: 'weather',
      adapter: { getOpacity: field.getOpacity, setOpacity: field.setOpacity },
    },
    { id: 'field-outline', title: 'Forecast area', group: 'weather' },
    { id: 'cities', title: 'Cities', group: 'reference' },
  ]);

  const control = useLayerControl({ layers, groups, map });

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
  const cities: FeatureCollection<Point> = {
    type: 'FeatureCollection',
    features: CITIES.map(([name, lng, lat]) => ({
      type: 'Feature',
      properties: { name },
      geometry: { type: 'Point', coordinates: [lng, lat] },
    })),
  };

  /** The props of `examples/layer-panel/DataLayers.vue`. */
  const dataLayers: LayerPanelDataLayersProps = {
    outline,
    cities,
    customLayer: field.layer,
  };

  const legend: GradientLegendItem[] = [
    {
      min: -10,
      max: 35,
      minLabel: '-10 °C',
      maxLabel: '35 °C',
      colors: ['#3b82bd', '#fee08b', '#d53e4f'],
    },
  ];

  // The layers are added after this; the control gives each layer its
  // state when the layer appears on the map.
  function onLoaded(instance: MaplibreMap): void {
    map.value = instance;
  }

  function zoomTo(layerId: string): void {
    const bounds = BOUNDS[layerId];
    if (bounds) map.value?.fitBounds(bounds, { padding: 40 });
  }

  /** Remove a row from the list and hide the layer on the map. */
  function remove(layerId: string): void {
    control.setVisible(layerId, false);
    layers.value = layers.value.filter((l) => l.id !== layerId);
  }

  return {
    control,
    groups,
    dataLayers,
    legend,
    codeExample: CODE_EXAMPLE,
    onLoaded,
    zoomTo,
    remove,
  };
}

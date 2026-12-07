import { describe, it, expect } from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { shallowRef } from 'vue';
import type { Component } from 'vue';
import type {
  LayerSpecification,
  Map,
  RasterSourceSpecification,
  VectorSourceSpecification,
} from 'maplibre-gl';
import VLayerMaplibreRaster from '../../src/layers/maplibre/raster/VLayerMaplibreRaster.vue';
import VLayerMaplibreVector from '../../src/layers/maplibre/vector/VLayerMaplibreVector.vue';
import { MapKey } from '../../src/utils/symbols';
import '../setup';

/**
 * A layer with no `layout.visibility` is visible: that is MapLibre's default.
 * The vector and raster layer components used the `before` prop only when
 * the layer spec said `visibility: 'visible'` in so many words.
 */
class OrderMap {
  style = { _loaded: true };
  /** Layer ids, bottom to top. */
  order: string[] = ['water', 'labels'];
  sources = new Set<string>();

  on() {
    return this;
  }

  off() {
    return this;
  }

  isStyleLoaded() {
    return true;
  }

  getCanvas() {
    return { style: {} };
  }

  getStyle() {
    return { layers: this.order.map((id) => ({ id })) };
  }

  getSource(id: string) {
    return this.sources.has(id) ? { id } : undefined;
  }

  addSource(id: string) {
    this.sources.add(id);
    return this;
  }

  removeSource(id: string) {
    this.sources.delete(id);
    return this;
  }

  getLayer(id: string) {
    return this.order.includes(id) ? { id } : undefined;
  }

  addLayer(layer: { id: string }, before?: string) {
    if (before && !this.order.includes(before)) {
      throw new Error(
        `Cannot add layer before non-existing layer "${before}".`,
      );
    }
    if (before) this.order.splice(this.order.indexOf(before), 0, layer.id);
    else this.order.push(layer.id);
    return this;
  }

  moveLayer(id: string, before?: string) {
    this.order = this.order.filter((layerId) => layerId !== id);
    if (before) this.order.splice(this.order.indexOf(before), 0, id);
    else this.order.push(id);
    return this;
  }

  removeLayer(id: string) {
    this.order = this.order.filter((layerId) => layerId !== id);
    return this;
  }

  setLayoutProperty() {
    return this;
  }

  setPaintProperty() {
    return this;
  }
}

const vectorSource: VectorSourceSpecification = {
  type: 'vector',
  url: 'https://example.com/tiles.json',
};
const rasterSource: RasterSourceSpecification = {
  type: 'raster',
  tiles: ['https://example.com/{z}/{x}/{y}.png'],
  tileSize: 256,
};
// No `layout`: the layer is visible by MapLibre's default.
const fill: LayerSpecification = {
  id: 'tracts',
  type: 'fill',
  source: 'data',
  'source-layer': 'tracts',
};
const imagery: LayerSpecification = {
  id: 'imagery',
  type: 'raster',
  source: 'data',
};

function mountLayer(
  component: Component,
  map: OrderMap,
  props: Record<string, unknown>,
) {
  return mount(component, {
    props,
    global: {
      provide: { [MapKey as symbol]: shallowRef(map as unknown as Map) },
    },
  });
}

describe('VLayerMaplibreVector: before', () => {
  it('adds a layer with no layout under the `before` layer', () => {
    const map = new OrderMap();
    mountLayer(VLayerMaplibreVector, map, {
      sourceId: 'data',
      layerId: 'tracts',
      source: vectorSource,
      layer: fill,
      before: 'labels',
    });
    expect(map.order).toEqual(['water', 'tracts', 'labels']);
  });

  it('moves a layer with no layout when `before` changes', async () => {
    const map = new OrderMap();
    const wrapper = mountLayer(VLayerMaplibreVector, map, {
      sourceId: 'data',
      layerId: 'tracts',
      source: vectorSource,
      layer: fill,
    });
    expect(map.order).toEqual(['water', 'labels', 'tracts']);

    await wrapper.setProps({ before: 'labels' });
    expect(map.order).toEqual(['water', 'tracts', 'labels']);
  });

  // MapLibre rejects a `before` id that it cannot find.
  it('adds the layer on top when the `before` layer is not on the map', () => {
    const map = new OrderMap();
    mountLayer(VLayerMaplibreVector, map, {
      sourceId: 'data',
      layerId: 'tracts',
      source: vectorSource,
      layer: fill,
      before: 'not-there',
    });
    expect(map.order).toEqual(['water', 'labels', 'tracts']);
  });
});

describe('VLayerMaplibreRaster: before', () => {
  it('adds a layer with no layout under the `before` layer', () => {
    const map = new OrderMap();
    mountLayer(VLayerMaplibreRaster, map, {
      sourceId: 'data',
      layerId: 'imagery',
      source: rasterSource,
      layer: imagery,
      before: 'labels',
    });
    expect(map.order).toEqual(['water', 'imagery', 'labels']);
  });

  it('moves a layer with no layout when `before` changes', async () => {
    const map = new OrderMap();
    const wrapper = mountLayer(VLayerMaplibreRaster, map, {
      sourceId: 'data',
      layerId: 'imagery',
      source: rasterSource,
      layer: imagery,
    });
    expect(map.order).toEqual(['water', 'labels', 'imagery']);

    await wrapper.setProps({ before: 'labels' });
    expect(map.order).toEqual(['water', 'imagery', 'labels']);
  });
});

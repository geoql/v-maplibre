import { describe, it, expect, vi } from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { nextTick, shallowRef } from 'vue';
import type { CustomLayerInterface, Map } from 'maplibre-gl';
import VLayerMaplibreCustom from '../../src/layers/maplibre/custom-layer/VLayerMaplibreCustom.vue';
import { MapKey } from '../../src/utils/symbols';
import '../setup';

type Handler = () => void;

/** The parts of a MapLibre map that a custom layer component uses. */
class LayerMap {
  style = { _loaded: true };
  /** Layer ids, bottom to top. */
  order: string[] = [];
  /** The object that was given to `addLayer`, per id. */
  added = new globalThis.Map<string, unknown>();
  removed = false;
  private handlers = new globalThis.Map<string, Set<Handler>>();

  on(event: string, handler: Handler) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)?.add(handler);
    return this;
  }

  off(event: string, handler: Handler) {
    this.handlers.get(event)?.delete(handler);
    return this;
  }

  fire(event: string) {
    for (const handler of [...(this.handlers.get(event) ?? [])]) handler();
  }

  listenerCount() {
    let count = 0;
    for (const set of this.handlers.values()) count += set.size;
    return count;
  }

  isStyleLoaded() {
    return this.style._loaded;
  }

  getLayer(id: string) {
    return this.order.includes(id) ? { id } : undefined;
  }

  addLayer(layer: { id: string }, before?: string) {
    if (!this.style._loaded) throw new Error('Style is not done loading.');
    if (this.order.includes(layer.id)) {
      throw new Error(`Layer "${layer.id}" already exists on this map.`);
    }
    if (before && !this.order.includes(before)) {
      throw new Error(
        `Cannot add layer before non-existing layer "${before}".`,
      );
    }
    if (before) this.order.splice(this.order.indexOf(before), 0, layer.id);
    else this.order.push(layer.id);
    this.added.set(layer.id, layer);
    this.fire('styledata');
    return this;
  }

  /** A layer that some other code adds (a basemap layer, another component). */
  addOther(id: string) {
    this.order.push(id);
    this.fire('styledata');
  }

  moveLayer(id: string, before: string) {
    this.order = this.order.filter((layerId) => layerId !== id);
    this.order.splice(this.order.indexOf(before), 0, id);
    return this;
  }

  removeLayer(id: string) {
    if (this.removed) throw new Error('The map was removed.');
    this.order = this.order.filter((layerId) => layerId !== id);
    this.added.delete(id);
    return this;
  }

  /** What `map.setStyle()` does: the style is parsed again, then loaded. */
  setStyle(basemapLayers: string[]) {
    this.order = [...basemapLayers];
    this.added.clear();
    this.fire('style.load');
  }
}

function customLayer(id: string): CustomLayerInterface {
  return { id, type: 'custom', render: () => {} };
}

function mountLayer(
  map: LayerMap,
  props: { layer: CustomLayerInterface | null; before?: string },
) {
  return mount(VLayerMaplibreCustom, {
    props,
    global: {
      provide: { [MapKey as symbol]: shallowRef(map as unknown as Map) },
    },
  });
}

describe('VLayerMaplibreCustom', () => {
  it('adds the custom layer object itself to the map', () => {
    const map = new LayerMap();
    map.order = ['water', 'labels'];
    const field = customLayer('field');
    mountLayer(map, { layer: field });
    expect(map.order).toEqual(['water', 'labels', 'field']);
    // MapLibre calls methods on this object, so it must not be a copy.
    expect(map.added.get('field')).toBe(field);
  });

  it('waits for the style, then adds the layer', () => {
    const map = new LayerMap();
    map.style._loaded = false;
    mountLayer(map, { layer: customLayer('field') });
    expect(map.order).toEqual([]);

    map.style._loaded = true;
    map.fire('style.load');
    expect(map.order).toEqual(['field']);
  });

  it('adds the layer once when several events report a ready style', () => {
    const map = new LayerMap();
    mountLayer(map, { layer: customLayer('field') });
    map.fire('idle');
    map.fire('style.load');
    map.fire('idle');
    expect(map.order).toEqual(['field']);
  });

  it('adds the layer under the `before` layer', () => {
    const map = new LayerMap();
    map.order = ['water', 'labels'];
    mountLayer(map, { layer: customLayer('field'), before: 'labels' });
    expect(map.order).toEqual(['water', 'field', 'labels']);
  });

  it('moves under the `before` layer when that layer comes later', () => {
    const map = new LayerMap();
    map.order = ['water'];
    mountLayer(map, { layer: customLayer('field'), before: 'cities' });
    expect(map.order).toEqual(['water', 'field']);

    map.addOther('cities');
    map.fire('idle');
    expect(map.order).toEqual(['water', 'field', 'cities']);
  });

  it('moves when the `before` prop changes', async () => {
    const map = new LayerMap();
    map.order = ['water', 'roads', 'labels'];
    const wrapper = mountLayer(map, {
      layer: customLayer('field'),
      before: 'labels',
    });
    expect(map.order).toEqual(['water', 'roads', 'field', 'labels']);

    await wrapper.setProps({ before: 'roads' });
    expect(map.order).toEqual(['water', 'field', 'roads', 'labels']);
  });

  // `map.setStyle()` drops every layer that is not in the new style.
  it('adds the layer again after the style changes', () => {
    const map = new LayerMap();
    map.order = ['water', 'labels'];
    const field = customLayer('field');
    mountLayer(map, { layer: field, before: 'labels' });

    map.setStyle(['ocean', 'labels']);
    expect(map.order).toEqual(['ocean', 'field', 'labels']);
    expect(map.added.get('field')).toBe(field);
  });

  it('replaces the layer when the `layer` prop changes', async () => {
    const map = new LayerMap();
    map.order = ['water'];
    const wrapper = mountLayer(map, { layer: customLayer('field') });
    const wind = customLayer('wind');

    await wrapper.setProps({ layer: wind });
    expect(map.order).toEqual(['water', 'wind']);
    expect(map.added.get('wind')).toBe(wind);
  });

  // A layer that is made after its data loads starts as `null`. A `v-if`
  // on the component is not safe next to map controls, which move their
  // elements out of the map's DOM.
  it('adds nothing while `layer` is null, then adds the layer', async () => {
    const map = new LayerMap();
    map.order = ['water'];
    const wrapper = mountLayer(map, { layer: null });
    map.fire('idle');
    expect(map.order).toEqual(['water']);

    const field = customLayer('field');
    await wrapper.setProps({ layer: field });
    expect(map.order).toEqual(['water', 'field']);
    expect(map.added.get('field')).toBe(field);
  });

  it('removes the layer when `layer` becomes null', async () => {
    const map = new LayerMap();
    map.order = ['water'];
    const wrapper = mountLayer(map, { layer: customLayer('field') });
    expect(map.order).toEqual(['water', 'field']);

    await wrapper.setProps({ layer: null });
    expect(map.order).toEqual(['water']);
    expect(() => wrapper.unmount()).not.toThrow();
  });

  it('removes the layer and its listeners on unmount', () => {
    const map = new LayerMap();
    map.order = ['water'];
    const wrapper = mountLayer(map, { layer: customLayer('field') });
    expect(map.order).toEqual(['water', 'field']);
    expect(map.listenerCount()).toBeGreaterThan(0);

    wrapper.unmount();
    expect(map.order).toEqual(['water']);
    expect(map.listenerCount()).toBe(0);
  });

  // `VMap` removes the map after its children unmount, but a parent can
  // remove the map first. MapLibre then throws on every style call.
  it('does not throw on unmount when the map is already removed', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const map = new LayerMap();
    const wrapper = mountLayer(map, { layer: customLayer('field') });
    map.removed = true;
    expect(() => wrapper.unmount()).not.toThrow();
    await nextTick();
    // The failed removal is reported, not hidden.
    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });
});

import { describe, it, expect, beforeEach } from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue';
import type { Map as MapLibreMap } from 'maplibre-gl';
import VMap from '../../src/map/VMap.vue';
import { useBasemapLabels } from '../../src/map/use-basemap-labels';
import { defaultMapOptions, MockMap } from '../setup';

interface StyleLayer {
  id: string;
  type: string;
  layout?: { visibility?: 'visible' | 'none' };
}

/**
 * The part of a MapLibre map that the basemap labels use. A style is parsed
 * when `loadStyle()` runs, which is when MapLibre fires `style.load` (after
 * the first load and after each `setStyle()`).
 */
class LabelMap {
  style = { _loaded: false };
  layers: StyleLayer[] = [];
  /** Each `setLayoutProperty` call, in order. */
  calls: string[] = [];
  private handlers = new Map<string, Set<() => void>>();

  on(event: string, handler: () => void) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)?.add(handler);
    return this;
  }

  off(event: string, handler: () => void) {
    this.handlers.get(event)?.delete(handler);
    return this;
  }

  loadStyle(layers: StyleLayer[]) {
    this.layers = layers.map((layer) => ({ ...layer }));
    this.style._loaded = true;
    for (const handler of [...(this.handlers.get('style.load') ?? [])]) {
      handler();
    }
  }

  addLayer(layer: StyleLayer) {
    this.layers.push({ ...layer });
    return this;
  }

  getStyle() {
    // MapLibre gives `undefined` here until the style is parsed, so a read
    // of `.layers` throws.
    if (!this.style._loaded) throw new TypeError('The style is not parsed');
    return { layers: this.layers.map((layer) => ({ ...layer })) };
  }

  /** `setStyle()` starts: the new style is not parsed yet. */
  startStyleChange() {
    this.style._loaded = false;
  }

  getLayer(id: string) {
    return this.layers.find((layer) => layer.id === id);
  }

  setLayoutProperty(id: string, name: string, value: 'visible' | 'none') {
    if (!this.style._loaded) throw new Error('Style is not done loading.');
    const layer = this.getLayer(id);
    if (!layer) throw new Error(`No layer "${id}"`);
    layer.layout = { ...layer.layout, [name]: value };
    this.calls.push(`${id}=${value}`);
    return this;
  }

  visibility(id: string): string {
    return this.getLayer(id)?.layout?.visibility ?? 'visible';
  }
}

const BASEMAP: StyleLayer[] = [
  { id: 'water', type: 'fill' },
  { id: 'roads', type: 'line' },
  { id: 'place-labels', type: 'symbol' },
  { id: 'road-labels', type: 'symbol' },
  // The style itself hides this one.
  { id: 'poi-labels', type: 'symbol', layout: { visibility: 'none' } },
];

function host(map: LabelMap, initial: boolean) {
  const visible = ref(initial);
  const mapRef = shallowRef<MapLibreMap | null>(null);
  const wrapper = mount(
    defineComponent({
      setup() {
        useBasemapLabels(mapRef, () => visible.value);
        return () => h('div');
      },
    }),
  );
  // VMap sets the map in onMounted, before the style request resolves.
  mapRef.value = map as unknown as MapLibreMap;
  return { visible, wrapper };
}

describe('useBasemapLabels', () => {
  it('hides the symbol layers of the basemap and no other layer', async () => {
    const map = new LabelMap();
    const { visible } = host(map, true);
    await nextTick();
    map.loadStyle(BASEMAP);
    expect(map.calls).toEqual([]);

    visible.value = false;
    await nextTick();

    expect(map.visibility('place-labels')).toBe('none');
    expect(map.visibility('road-labels')).toBe('none');
    expect(map.visibility('water')).toBe('visible');
    expect(map.visibility('roads')).toBe('visible');
  });

  it('shows them again with the visibility that the style gave each', async () => {
    const map = new LabelMap();
    const { visible } = host(map, true);
    await nextTick();
    map.loadStyle(BASEMAP);

    visible.value = false;
    await nextTick();
    visible.value = true;
    await nextTick();

    expect(map.visibility('place-labels')).toBe('visible');
    expect(map.visibility('road-labels')).toBe('visible');
    // The style hides this layer, so it stays hidden.
    expect(map.visibility('poi-labels')).toBe('none');
  });

  it('waits for the style when the labels start hidden', async () => {
    const map = new LabelMap();
    host(map, false);
    await nextTick();
    // A call now would throw "Style is not done loading."
    expect(map.calls).toEqual([]);

    map.loadStyle(BASEMAP);

    expect(map.visibility('place-labels')).toBe('none');
    expect(map.visibility('road-labels')).toBe('none');
  });

  it('leaves a symbol layer alone that was added after the style loaded', async () => {
    const map = new LabelMap();
    const { visible } = host(map, true);
    await nextTick();
    map.loadStyle(BASEMAP);
    // A layer component of the consumer, for example cluster counts.
    map.addLayer({ id: 'cluster-count', type: 'symbol' });

    visible.value = false;
    await nextTick();

    expect(map.visibility('cluster-count')).toBe('visible');
    expect(map.calls.some((call) => call.startsWith('cluster-count'))).toBe(
      false,
    );
  });

  it('hides the labels of a new style after setStyle()', async () => {
    const map = new LabelMap();
    host(map, false);
    await nextTick();
    map.loadStyle(BASEMAP);

    // `setStyle()` replaces the layers and fires `style.load` again.
    map.loadStyle([
      { id: 'land', type: 'fill' },
      { id: 'city-names', type: 'symbol' },
    ]);

    expect(map.visibility('city-names')).toBe('none');
    expect(map.visibility('land')).toBe('visible');
  });

  it('does not change the style while a new style loads', async () => {
    const map = new LabelMap();
    const { visible } = host(map, true);
    await nextTick();
    map.loadStyle(BASEMAP);
    map.startStyleChange();

    // MapLibre throws "Style is not done loading." for a change now.
    visible.value = false;
    await nextTick();
    expect(map.calls).toEqual([]);

    map.loadStyle([{ id: 'city-names', type: 'symbol' }]);
    expect(map.visibility('city-names')).toBe('none');
  });

  it('skips a basemap layer that is gone from the map', async () => {
    const map = new LabelMap();
    const { visible } = host(map, true);
    await nextTick();
    map.loadStyle(BASEMAP);
    map.layers = map.layers.filter((layer) => layer.id !== 'road-labels');

    visible.value = false;
    await nextTick();

    expect(map.visibility('place-labels')).toBe('none');
  });

  it('does nothing on a raster basemap: its labels are pixels of the tiles', async () => {
    const map = new LabelMap();
    const { visible } = host(map, true);
    await nextTick();
    map.loadStyle([
      { id: 'background', type: 'background' },
      { id: 'satellite', type: 'raster' },
    ]);

    visible.value = false;
    await nextTick();

    expect(map.calls).toEqual([]);
    expect(map.visibility('satellite')).toBe('visible');
  });

  it('hides the vector labels over a raster basemap (a hybrid style)', async () => {
    const map = new LabelMap();
    host(map, false);
    await nextTick();
    map.loadStyle([
      { id: 'satellite', type: 'raster' },
      { id: 'road-names', type: 'symbol' },
    ]);

    expect(map.visibility('road-names')).toBe('none');
    expect(map.visibility('satellite')).toBe('visible');
  });

  it('stops listening to the map when the component unmounts', async () => {
    const map = new LabelMap();
    const { wrapper } = host(map, false);
    await nextTick();
    wrapper.unmount();

    map.loadStyle(BASEMAP);

    expect(map.calls).toEqual([]);
  });
});

describe('VMap basemapLabels', () => {
  beforeEach(() => {
    const container = document.createElement('div');
    container.id = 'map';
    document.body.appendChild(container);
  });

  it('hides the labels of the basemap when the prop is false', async () => {
    const wrapper = mount(VMap, {
      props: { options: defaultMapOptions, basemapLabels: false },
    });
    await nextTick();
    const map = MockMap.lastInstance;
    if (!map) throw new Error('VMap made no map');
    map._setLayer('water', { type: 'fill' });
    map._setLayer('place-labels', { type: 'symbol' });
    map.fire('style.load');

    expect(map.getLayoutProperty('place-labels', 'visibility')).toBe('none');
    expect(map.getLayoutProperty('water', 'visibility')).toBeUndefined();

    await wrapper.setProps({ basemapLabels: true });
    expect(map.getLayoutProperty('place-labels', 'visibility')).toBe('visible');
  });

  it('does not touch the style by default', async () => {
    mount(VMap, { props: { options: defaultMapOptions } });
    await nextTick();
    const map = MockMap.lastInstance;
    if (!map) throw new Error('VMap made no map');
    map._setLayer('place-labels', { type: 'symbol' });
    map.fire('style.load');

    expect(map.getLayoutProperty('place-labels', 'visibility')).toBeUndefined();
  });
});

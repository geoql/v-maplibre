import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { ref, nextTick } from 'vue';
import VControlLayer from '../../src/controls/layer/VControlLayer.vue';
import VControlLayerGroup from '../../src/controls/layer/VControlLayerGroup.vue';
import type { LayerControlAdapter } from '../../src/controls/layer/types';
import { MapKey } from '../../src/utils/symbols';
import '../setup';

// A map whose layers are given by id → type, like map.getLayer() returns.
function createMap(layers: Record<string, string>) {
  return {
    getLayer: vi.fn((id: string) =>
      layers[id] ? { id, type: layers[id] } : undefined,
    ),
    setLayoutProperty: vi.fn(),
    getLayoutProperty: vi.fn(),
    setPaintProperty: vi.fn(),
    getPaintProperty: vi.fn(),
    addControl: vi.fn(),
    removeControl: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  };
}

function provide(map: ReturnType<typeof createMap>) {
  return { global: { provide: { [MapKey as symbol]: ref(map) } } };
}

async function setSlider(
  wrapper: ReturnType<typeof mount>,
  percent: number,
  index = 0,
) {
  const input = wrapper.findAll('input[type="range"]')[index]!;
  (input.element as HTMLInputElement).value = String(percent);
  await input.trigger('input');
  await nextTick();
}

describe('layer controls with MapLibre custom layers', () => {
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
  });

  describe('VControlLayer', () => {
    it('calls adapter.setOpacity and emits opacity-change', async () => {
      const map = createMap({ field: 'custom' });
      const setOpacity = vi.fn();
      const wrapper = mount(VControlLayer, {
        props: { layerId: 'field', adapter: { setOpacity } },
        ...provide(map),
      });
      await nextTick();
      setOpacity.mockClear();

      await setSlider(wrapper, 40);

      expect(setOpacity).toHaveBeenCalledWith(0.4);
      expect(map.setPaintProperty).not.toHaveBeenCalled();
      expect(wrapper.emitted('opacity-change')?.at(-1)).toEqual([0.4]);
      expect(wrapper.emitted('update:opacity')?.at(-1)).toEqual([0.4]);
    });

    it('calls adapter.setVisible instead of the layout property', async () => {
      const map = createMap({ field: 'custom' });
      const setVisible = vi.fn();
      const wrapper = mount(VControlLayer, {
        props: { layerId: 'field', adapter: { setVisible } },
        ...provide(map),
      });
      await nextTick();
      setVisible.mockClear();

      await wrapper.find('.v-layer-control-toggle').trigger('click');
      await nextTick();

      expect(setVisible).toHaveBeenCalledWith(false);
      expect(map.setLayoutProperty).not.toHaveBeenCalled();
      expect(wrapper.emitted('visibility-change')?.at(-1)).toEqual([false]);
    });

    it('still hides a custom layer without an adapter', async () => {
      const map = createMap({ field: 'custom' });
      const wrapper = mount(VControlLayer, {
        props: { layerId: 'field' },
        ...provide(map),
      });
      await nextTick();

      await wrapper.find('.v-layer-control-toggle').trigger('click');
      await nextTick();

      expect(map.setLayoutProperty).toHaveBeenLastCalledWith(
        'field',
        'visibility',
        'none',
      );
      expect(wrapper.emitted('visibility-change')?.at(-1)).toEqual([false]);
    });

    it('emits opacity-change for a custom layer without an adapter and warns once', async () => {
      const map = createMap({ field: 'custom' });
      const wrapper = mount(VControlLayer, {
        props: { layerId: 'field' },
        ...provide(map),
      });
      await nextTick();

      await setSlider(wrapper, 30);
      await setSlider(wrapper, 20);

      expect(map.setPaintProperty).not.toHaveBeenCalled();
      expect(wrapper.emitted('opacity-change')?.at(-1)).toEqual([0.2]);
      const adapterWarnings = warn.mock.calls.filter((c) =>
        String(c[0]).includes('adapter'),
      );
      expect(adapterWarnings).toHaveLength(1);
    });

    it('seeds the slider from adapter.getOpacity when no opacity is given', async () => {
      const map = createMap({ field: 'custom' });
      const adapter: LayerControlAdapter = {
        getOpacity: () => 0.65,
        setOpacity: vi.fn(),
      };
      const wrapper = mount(VControlLayer, {
        props: { layerId: 'field', adapter },
        ...provide(map),
      });
      await nextTick();

      expect(wrapper.find('.v-layer-control-value').text()).toBe('65%');
    });

    it('prefers the opacity prop over adapter.getOpacity', async () => {
      const map = createMap({ field: 'custom' });
      const wrapper = mount(VControlLayer, {
        props: {
          layerId: 'field',
          opacity: 0.3,
          adapter: { getOpacity: () => 0.65 },
        },
        ...provide(map),
      });
      await nextTick();

      expect(wrapper.find('.v-layer-control-value').text()).toBe('30%');
    });

    it('sets raster-opacity on a raster layer', async () => {
      const map = createMap({ imagery: 'raster' });
      const wrapper = mount(VControlLayer, {
        props: { layerId: 'imagery' },
        ...provide(map),
      });
      await nextTick();

      await setSlider(wrapper, 50);

      expect(map.setPaintProperty).toHaveBeenLastCalledWith(
        'imagery',
        'raster-opacity',
        0.5,
      );
    });
  });

  describe('VControlLayerGroup', () => {
    it('routes each layer through its own adapter', async () => {
      const map = createMap({ field: 'custom', roads: 'line' });
      const setOpacity = vi.fn();
      const wrapper = mount(VControlLayerGroup, {
        props: {
          layers: [
            { id: 'field', title: 'Field', adapter: { setOpacity } },
            { id: 'roads', title: 'Roads' },
          ],
        },
        ...provide(map),
      });
      await nextTick();
      setOpacity.mockClear();
      map.setPaintProperty.mockClear();

      await setSlider(wrapper, 25, 0);
      await setSlider(wrapper, 75, 1);

      expect(setOpacity).toHaveBeenCalledWith(0.25);
      expect(map.setPaintProperty).toHaveBeenCalledTimes(1);
      expect(map.setPaintProperty).toHaveBeenCalledWith(
        'roads',
        'line-opacity',
        0.75,
      );
      expect(wrapper.emitted('opacity-change')).toContainEqual([
        { layerId: 'field', opacity: 0.25 },
      ]);
    });

    it('emits opacity-change for a custom layer without an adapter', async () => {
      const map = createMap({ field: 'custom' });
      const wrapper = mount(VControlLayerGroup, {
        props: { layers: [{ id: 'field', title: 'Field' }] },
        ...provide(map),
      });
      await nextTick();

      await setSlider(wrapper, 10);

      expect(wrapper.emitted('opacity-change')?.at(-1)).toEqual([
        { layerId: 'field', opacity: 0.1 },
      ]);
    });

    it('calls adapter.setVisible on toggle', async () => {
      const map = createMap({ field: 'custom' });
      const setVisible = vi.fn();
      const wrapper = mount(VControlLayerGroup, {
        props: {
          layers: [{ id: 'field', title: 'Field', adapter: { setVisible } }],
        },
        ...provide(map),
      });
      await nextTick();
      setVisible.mockClear();

      await wrapper.find('.v-layer-group-toggle').trigger('click');

      expect(setVisible).toHaveBeenCalledWith(false);
      expect(map.setLayoutProperty).not.toHaveBeenCalled();
    });

    it('seeds a row from adapter.getOpacity', async () => {
      const map = createMap({ field: 'custom' });
      const wrapper = mount(VControlLayerGroup, {
        props: {
          layers: [
            { id: 'field', title: 'Field', adapter: { getOpacity: () => 0.8 } },
          ],
        },
        ...provide(map),
      });
      await nextTick();

      expect(wrapper.find('.v-layer-group-value').text()).toBe('80%');
    });
  });
});

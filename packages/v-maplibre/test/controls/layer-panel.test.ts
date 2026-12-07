import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue';
import type { Map } from 'maplibre-gl';
import VControlLayerGroup from '../../src/controls/layer/VControlLayerGroup.vue';
import VControlLayer from '../../src/controls/layer/VControlLayer.vue';
import VControlLegend from '../../src/controls/legend/VControlLegend.vue';
import {
  provideLayerControl,
  useLayerControl,
} from '../../src/controls/layer/useLayerControl';
import type {
  LayerConfig,
  LayerControl,
  LayerGroupConfig,
  UseLayerControlOptions,
} from '../../src/controls/layer/types';
import { MapKey } from '../../src/utils/symbols';
import '../setup';

function createMap(layers: Record<string, string>) {
  return {
    getLayer: vi.fn((id: string) =>
      layers[id] ? { id, type: layers[id] } : undefined,
    ),
    setLayoutProperty: vi.fn(),
    setPaintProperty: vi.fn(),
    getPaintProperty: vi.fn(),
    setFilter: vi.fn(),
    addControl: vi.fn(),
    removeControl: vi.fn(),
  };
}

type MockMap = ReturnType<typeof createMap>;

const LAYERS: LayerConfig[] = [
  { id: 'temp', title: 'Temperature', group: 'weather' },
  { id: 'rain', title: 'Rain', group: 'weather', visible: false },
  { id: 'districts', title: 'Districts', group: 'bounds' },
  { id: 'roads', title: 'Roads' },
];
const GROUPS: LayerGroupConfig[] = [
  { id: 'weather', title: 'Weather' },
  { id: 'bounds', title: 'Boundaries', collapsed: true },
];
const MAP_LAYERS = {
  temp: 'fill',
  rain: 'fill',
  districts: 'line',
  roads: 'line',
};

/** Last visibility written to the map for a layer, or undefined. */
function lastVisibility(map: MockMap, id: string): string | undefined {
  const calls = map.setLayoutProperty.mock.calls.filter((c) => c[0] === id);
  return calls.at(-1)?.[2] as string | undefined;
}

function mountControl(
  map: MockMap,
  options: Omit<UseLayerControlOptions, 'map'>,
): LayerControl {
  let control: LayerControl | undefined;
  mount(
    defineComponent({
      setup() {
        control = useLayerControl({
          ...options,
          map: shallowRef(map as unknown as Map),
        });
        return () => h('div');
      },
    }),
  );
  return control!;
}

describe('useLayerControl', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  it('a layer is visible only when its group and itself are on', () => {
    const map = createMap(MAP_LAYERS);
    const c = mountControl(map, { layers: LAYERS, groups: GROUPS });
    expect(c.isVisible('temp')).toBe(true);
    expect(c.isVisible('rain')).toBe(false);

    c.setGroupVisible('weather', false);
    expect(c.isVisible('temp')).toBe(false);
    expect(lastVisibility(map, 'temp')).toBe('none');
    // the layer keeps its own switch
    expect(c.getState('temp')?.visible).toBe(true);

    c.setGroupVisible('weather', true);
    expect(lastVisibility(map, 'temp')).toBe('visible');
    // rain was off on its own, so it stays off
    expect(lastVisibility(map, 'rain')).toBe('none');
  });

  it('groups layers and lists the rest as ungrouped', () => {
    const c = mountControl(createMap(MAP_LAYERS), {
      layers: LAYERS,
      groups: GROUPS,
    });
    expect(
      c.groups.value.map((g) => [g.id, g.layers.map((l) => l.id)]),
    ).toEqual([
      ['weather', ['temp', 'rain']],
      ['bounds', ['districts']],
    ]);
    expect(c.groups.value[1]?.collapsed).toBe(true);
    expect(c.ungrouped.value.map((l) => l.id)).toEqual(['roads']);
  });

  it('showOnly shows one layer and its group, hides the others', () => {
    const map = createMap(MAP_LAYERS);
    const c = mountControl(map, { layers: LAYERS, groups: GROUPS });
    c.setGroupVisible('bounds', false);
    c.showOnly('districts');
    expect(
      c.layers.value.filter((l) => l.effectiveVisible).map((l) => l.id),
    ).toEqual(['districts']);
    expect(lastVisibility(map, 'districts')).toBe('visible');
    expect(lastVisibility(map, 'roads')).toBe('none');
  });

  it('writes the state to a map that arrives later', async () => {
    const map = createMap(MAP_LAYERS);
    const mapRef = shallowRef<Map | null>(null);
    mount(
      defineComponent({
        setup() {
          useLayerControl({ layers: LAYERS, groups: GROUPS, map: mapRef });
          return () => h('div');
        },
      }),
    );
    expect(map.setLayoutProperty).not.toHaveBeenCalled();
    mapRef.value = map as unknown as Map;
    await nextTick();
    expect(lastVisibility(map, 'rain')).toBe('none');
    expect(lastVisibility(map, 'temp')).toBe('visible');
  });
});

describe('VControlLayerGroup with groups and actions', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  const mountGroup = (map: MockMap, extra: Record<string, unknown> = {}) =>
    mount(VControlLayerGroup, {
      props: { layers: LAYERS, groups: GROUPS, ...extra },
      slots: {
        'layer-actions': `<template #layer-actions="{ layer, state, showOnly }">
            <button class="act" :data-id="layer.id" :data-on="String(state.effectiveVisible)" @click="showOnly">⋯</button>
          </template>`,
        'group-actions': `<template #group-actions="{ group }">
            <span class="gact">{{ group.title }}</span>
          </template>`,
      },
      global: { provide: { [MapKey as symbol]: ref(map) } },
    });

  it('renders group headers, hides rows of a collapsed group', () => {
    const wrapper = mountGroup(createMap(MAP_LAYERS));
    const headers = wrapper.findAll('.v-layer-group-section-toggle');
    expect(headers.map((b) => b.text())).toEqual(['Weather', 'Boundaries']);
    expect(headers.map((b) => b.attributes('aria-expanded'))).toEqual([
      'true',
      'false',
    ]);
    const titles = wrapper
      .findAll('.v-layer-group-item-title')
      .map((t) => t.text());
    expect(titles).toEqual(['Temperature', 'Rain', 'Roads']);
  });

  it('expands a collapsed group on click', async () => {
    const wrapper = mountGroup(createMap(MAP_LAYERS));
    await wrapper.findAll('.v-layer-group-section-toggle')[1]!.trigger('click');
    expect(wrapper.text()).toContain('Districts');
  });

  it('renders the layer-actions slot once per visible row with row state', () => {
    const wrapper = mountGroup(createMap(MAP_LAYERS));
    const actions = wrapper.findAll('.act');
    expect(actions.map((a) => a.attributes('data-id'))).toEqual([
      'temp',
      'rain',
      'roads',
    ]);
    expect(actions.map((a) => a.attributes('data-on'))).toEqual([
      'true',
      'false',
      'true',
    ]);
    expect(wrapper.findAll('.gact').map((g) => g.text())).toEqual([
      'Weather',
      'Boundaries',
    ]);
  });

  it('a slot action can drive the map (show only this)', async () => {
    const map = createMap(MAP_LAYERS);
    const wrapper = mountGroup(map);
    await wrapper.findAll('.act')[2]!.trigger('click'); // roads
    expect(lastVisibility(map, 'roads')).toBe('visible');
    expect(lastVisibility(map, 'temp')).toBe('none');
  });

  it('the group eye hides its layers and emits group-visibility-change', async () => {
    const map = createMap(MAP_LAYERS);
    const wrapper = mountGroup(map);
    const eye = wrapper.find(
      '.v-layer-group-section-header .v-layer-group-toggle',
    );
    expect(eye.attributes('aria-label')).toBe('Hide Weather');
    await eye.trigger('click');
    expect(lastVisibility(map, 'temp')).toBe('none');
    expect(wrapper.emitted('group-visibility-change')?.at(-1)).toEqual([
      { groupId: 'weather', visible: false },
    ]);
    const temp = wrapper.findAll('.v-layer-group-item')[0]!;
    expect(temp.classes()).toContain('is-group-hidden');
  });

  it('without groups renders a flat list as before', () => {
    const wrapper = mount(VControlLayerGroup, {
      props: { layers: [{ id: 'roads', title: 'Roads' }] },
      global: { provide: { [MapKey as symbol]: ref(createMap(MAP_LAYERS)) } },
    });
    expect(wrapper.find('.v-layer-group-section').exists()).toBe(false);
    expect(wrapper.find('.v-layer-group-item-title').text()).toBe('Roads');
  });

  it('position inline does not add a map control', () => {
    const map = createMap(MAP_LAYERS);
    const wrapper = mountGroup(map, { position: 'inline' });
    expect(map.addControl).not.toHaveBeenCalled();
    expect(wrapper.classes()).toContain('is-inline');
  });
});

describe('shared state outside the map (inline panel)', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => warn.mockRestore());

  it('a provided control drives an inline group and dims the legend', async () => {
    const map = createMap(MAP_LAYERS);
    const Panel = defineComponent({
      setup() {
        provideLayerControl(
          useLayerControl({
            layers: LAYERS,
            groups: GROUPS,
            map: shallowRef(map as unknown as Map),
          }),
        );
        return () =>
          h('div', [
            h(VControlLayerGroup, { position: 'inline' }),
            h(VControlLegend, {
              position: 'inline',
              layerIds: ['temp', 'rain'],
              type: 'category',
              title: 'Weather legend',
              items: [{ value: 'hot', label: 'Hot', color: '#f00' }],
            }),
          ]);
      },
    });
    const wrapper = mount(Panel);
    await nextTick();
    expect(map.addControl).not.toHaveBeenCalled();
    const legend = wrapper.find('.v-legend-control');
    expect(legend.classes()).not.toContain('is-layers-hidden');

    await wrapper
      .find('.v-layer-group-section-header .v-layer-group-toggle')
      .trigger('click');
    expect(lastVisibility(map, 'temp')).toBe('none');
    expect(legend.classes()).toContain('is-layers-hidden');
    expect(legend.find('.v-legend-control-title').text()).toContain('(hidden)');
  });

  it('hideWhenLayersHidden hides the legend', async () => {
    const map = createMap(MAP_LAYERS);
    let control: LayerControl | undefined;
    const wrapper = mount(
      defineComponent({
        setup() {
          control = useLayerControl({
            layers: LAYERS,
            map: shallowRef(map as unknown as Map),
          });
          return () =>
            h(VControlLegend, {
              control,
              position: 'inline',
              layerIds: ['roads'],
              type: 'category',
              hideWhenLayersHidden: true,
              items: [{ value: 'a', label: 'A', color: '#000' }],
            });
        },
      }),
    );
    control!.setVisible('roads', false);
    await nextTick();
    expect(
      (wrapper.find('.v-legend-control').element as HTMLElement).style.display,
    ).toBe('none');
  });

  it('VControlLayer renders inline without addControl', () => {
    const map = createMap(MAP_LAYERS);
    const wrapper = mount(VControlLayer, {
      props: { layerId: 'roads', position: 'inline' },
      global: { provide: { [MapKey as symbol]: ref(map) } },
    });
    expect(map.addControl).not.toHaveBeenCalled();
    expect(wrapper.classes()).toContain('is-inline');
  });
});

describe('useLayerControl before the map exists', () => {
  it('writes nothing and warns nothing until the map arrives', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let control: LayerControl | undefined;
    mount(
      defineComponent({
        setup() {
          control = useLayerControl({ layers: LAYERS, map: shallowRef(null) });
          return () => h('div');
        },
      }),
    );
    expect(control!.apply()).toEqual({});
    control!.setVisible('roads', false);
    expect(control!.getState('roads')?.visible).toBe(false);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });
});

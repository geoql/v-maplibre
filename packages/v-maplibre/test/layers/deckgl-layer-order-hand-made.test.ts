import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import VMap from '../../src/map/VMap.vue';
import { VLayerDeckglPolygon, useDeckLayers } from '../../src/deckgl';
import { MockMapboxOverlay } from '../setup';
import '../setup';

// The chunk of the layer component arrives after the hand-made layer is added.
vi.mock('../../src/layers/deckgl/polygon', async (importOriginal) => {
  await new Promise((resolve) => setTimeout(resolve, 60));
  return importOriginal();
});

const defaultMapOptions = {
  container: 'map',
  style: 'https://demotiles.maplibre.org/style.json',
  center: [0, 0] as [number, number],
  zoom: 2,
};

describe('draw order of a hand-made deck.gl layer', () => {
  beforeEach(() => {
    const container = document.createElement('div');
    container.id = 'map';
    document.body.appendChild(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('puts a layer that useDeckLayers() adds after the components that are above it', async () => {
    const setProps = vi.spyOn(MockMapboxOverlay.prototype, 'setProps');
    const handMade = defineComponent({
      setup() {
        const { updateLayer } = useDeckLayers();
        updateLayer('hand-made', { id: 'hand-made' });
        return () => h('div');
      },
    });

    mount(VMap, {
      props: { options: defaultMapOptions },
      slots: {
        default: () => [
          h(VLayerDeckglPolygon, {
            id: 'areas',
            data: [],
            getPolygon: () => [],
          }),
          h(handMade),
        ],
      },
    });
    await new Promise((resolve) => setTimeout(resolve, 120));
    await vi.dynamicImportSettled();
    await flushPromises();

    const calls = setProps.mock.calls as [{ layers?: { id: string }[] }][];
    const last = calls.findLast(([props]) => props.layers);
    expect((last?.[0].layers ?? []).map((layer) => layer.id)).toEqual([
      'areas',
      'hand-made',
    ]);
  });
});

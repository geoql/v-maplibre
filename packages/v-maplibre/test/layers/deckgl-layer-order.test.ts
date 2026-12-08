import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { flushPromises, mount } from '@vue/test-utils';
import { h } from 'vue';
import VMap from '../../src/map/VMap.vue';
import {
  VLayerDeckglPolygon,
  VLayerDeckglScatterplot,
  VLayerDeckglText,
} from '../../src/deckgl';
import { MockMapboxOverlay } from '../setup';
import '../setup';

// Each layer component is its own chunk. Here the chunk of the first component
// arrives last and the chunk of the second one arrives second to last: the
// reverse of the template order.
vi.mock('../../src/layers/deckgl/polygon', async (importOriginal) => {
  await new Promise((resolve) => setTimeout(resolve, 60));
  return importOriginal();
});
vi.mock('../../src/layers/deckgl/scatterplot', async (importOriginal) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  return importOriginal();
});

const defaultMapOptions = {
  container: 'map',
  style: 'https://demotiles.maplibre.org/style.json',
  center: [0, 0] as [number, number],
  zoom: 2,
};

/** The ids of the layers that the overlay got last, in draw order. */
function drawOrder(setProps: ReturnType<typeof vi.spyOn>): string[] {
  const calls = setProps.mock.calls as [{ layers?: { id: string }[] }][];
  const last = calls.findLast(([props]) => props.layers);
  return (last?.[0].layers ?? []).map((layer) => layer.id);
}

async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 120));
  await vi.dynamicImportSettled();
  await flushPromises();
}

describe('draw order of deck.gl layer components', () => {
  beforeEach(() => {
    const container = document.createElement('div');
    container.id = 'map';
    document.body.appendChild(container);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('is the template order, not the order in which the chunks arrive', async () => {
    const setProps = vi.spyOn(MockMapboxOverlay.prototype, 'setProps');
    const getPosition = () => [0, 0];

    mount(VMap, {
      props: { options: defaultMapOptions },
      slots: {
        default: () => [
          h(VLayerDeckglPolygon, {
            id: 'areas',
            data: [],
            getPolygon: () => [],
          }),
          h(VLayerDeckglScatterplot, { id: 'points', data: [], getPosition }),
          h(VLayerDeckglText, {
            id: 'labels',
            data: [],
            getPosition,
            getText: () => '',
          }),
        ],
      },
    });
    await settle();

    expect(drawOrder(setProps)).toEqual(['areas', 'points', 'labels']);
  });
});

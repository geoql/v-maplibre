import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import VMap from '../../src/map/VMap.vue';
import { useDeckLayers } from '../../src/deckgl';
import { defaultMapOptions, MockMapboxOverlay } from '../setup';
import '../setup';

// No test in this file mounts a `VLayerDeckgl*` component and none calls
// `useDeckOverlay()`: the `@deck.gl/mapbox` loader must come from
// `useDeckLayers()` alone.

describe('useDeckLayers() with no layer component on the map', () => {
  beforeEach(() => {
    const container = document.createElement('div');
    container.id = 'map';
    document.body.appendChild(container);
    MockMapboxOverlay.constructionCount = 0;
  });

  it('constructs the overlay for a layer that updateLayer() adds', async () => {
    const handMadeLayers = defineComponent({
      setup() {
        const { updateLayer } = useDeckLayers();
        updateLayer('hand-made', { id: 'hand-made' });
        return () => h('div');
      },
    });

    const wrapper = mount(VMap, {
      props: { options: defaultMapOptions },
      slots: { default: () => h(handMadeLayers) },
    });
    await vi.dynamicImportSettled();
    await wrapper.vm.$nextTick();

    expect(MockMapboxOverlay.constructionCount).toBe(1);
  });
});

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { defineComponent, h, shallowRef } from 'vue';
import type { Map } from 'maplibre-gl';
import { provideDeckOverlay } from '../../src/layers/deckgl/_shared/deck-overlay-context';
import { MockMapboxOverlay } from '../setup';
import '../setup';

// This file imports only the core overlay context, as `VMap` does. Nothing in
// it registers the `@deck.gl/mapbox` loader.

describe('a deck.gl layer with no @deck.gl/mapbox loader', () => {
  beforeEach(() => {
    MockMapboxOverlay.constructionCount = 0;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('warns when a layer is added and nothing registered the @deck.gl/mapbox loader', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fakeMap = {
      isStyleLoaded: () => true,
      style: { _loaded: true },
      once: () => {},
      on: () => {},
      off: () => {},
      addControl: () => {},
      removeControl: () => {},
      triggerRepaint: () => {},
      getProjection: () => ({ type: 'mercator' }),
    } as unknown as Map;

    const harness = defineComponent({
      setup() {
        const { addLayer } = provideDeckOverlay(
          shallowRef<Map | null>(fakeMap),
        );
        addLayer({ id: 'first' });
        addLayer({ id: 'second' });
        return () => h('div');
      },
    });

    mount(harness);
    await vi.dynamicImportSettled();

    expect(MockMapboxOverlay.constructionCount).toBe(0);
    const messages = warn.mock.calls.map((call) => String(call[0]));
    expect(messages).toEqual([
      expect.stringContaining("'@geoql/v-maplibre/deck.gl'"),
    ]);
  });
});

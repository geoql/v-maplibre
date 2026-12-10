import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { defineComponent, h, shallowRef } from 'vue';
import type { Map } from 'maplibre-gl';
import { useDeckOverlay } from '../../src/layers/deckgl/_shared/use-deck-overlay';
import { MockMap, MockMapboxOverlay } from '../setup';
import '../setup';

/**
 * The interleaved overlay used to put the map on the globe projection every
 * time it was built: `map.getProjection()?.type !== 'globe'` → `setProjection()`.
 * An app that switches the projection itself (globe at low zoom, mercator above
 * a threshold) was therefore forced back to globe on every overlay init and on
 * every re-init after a remount.
 *
 * The other half of the same problem is MapLibre's projection *expression*
 * (`['interpolate', ['linear'], ['zoom'], …]`). `@deck.gl/mapbox` 9.4.2 reads it
 * as a type name and throws `Unsupported projection` (see
 * `deck-utils.ts:164-180` in that package), so an expression cannot be used
 * with the interleaved overlay at all — and overwriting it with a single type is
 * the wrong fix, because it deletes what the app asked for.
 */
describe('useDeckOverlay — projection ownership', () => {
  let consoleError: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    MockMapboxOverlay.constructionCount = 0;
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mountOverlay(
    map: MockMap,
    options: { globe?: boolean; manageProjection?: boolean },
  ) {
    let context: ReturnType<typeof useDeckOverlay> | null = null;
    const Harness = defineComponent({
      setup() {
        const mapRef = shallowRef<Map | null>(map as unknown as Map);
        context = useDeckOverlay(mapRef, options);
        context.addLayer({ id: 'overlay-layer' });
        return () => h('div');
      },
    });
    const wrapper = mount(Harness);
    return { wrapper, context: () => context! };
  }

  function newMap() {
    return new MockMap({ container: 'map' });
  }

  it('still puts the map on the globe when it owns the projection', async () => {
    const map = newMap();
    mountOverlay(map, { globe: true });
    await vi.dynamicImportSettled();

    expect(MockMapboxOverlay.constructionCount).toBe(1);
    expect(map.getProjection().type).toBe('globe');
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('does not force globe when the projection is managed elsewhere', async () => {
    const map = newMap();
    mountOverlay(map, { globe: true, manageProjection: false });
    await vi.dynamicImportSettled();

    // The overlay must exist for this to prove anything: a skipped init would
    // pass the projection check for the wrong reason.
    expect(MockMapboxOverlay.constructionCount).toBe(1);
    expect(map.getProjection().type).toBe('mercator');
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('leaves a projection expression alone', async () => {
    const map = newMap();
    const expression = [
      'interpolate',
      ['linear'],
      ['zoom'],
      7.8,
      'vertical-perspective',
      8.2,
      'mercator',
    ];
    map.setProjection({ type: expression });

    mountOverlay(map, { globe: true });
    await vi.dynamicImportSettled();

    expect(MockMapboxOverlay.constructionCount).toBe(1);
    expect(map.getProjection().type).toEqual(expression);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('applies the globe draw parameters only while the map is on the globe', async () => {
    const map = newMap();
    const { context } = mountOverlay(map, {
      globe: true,
      manageProjection: false,
    });
    await vi.dynamicImportSettled();
    // A layer that can be cloned, like a deck.gl layer, with its own
    // parameter that must survive every switch.
    const cloneable = (props: Record<string, unknown>) => ({
      id: 'columns',
      props,
      clone(next: Record<string, unknown>) {
        return cloneable({ ...props, ...next });
      },
    });
    context().addLayer(cloneable({ parameters: { blend: true } }));
    const drawn = () => {
      const overlay = context().overlay.value as unknown as {
        _layers: {
          id: string;
          props: { parameters?: Record<string, unknown> };
        }[];
      };
      return overlay._layers.find((layer) => layer.id === 'columns')?.props
        .parameters;
    };

    // Mercator: the depth test stays on, so 3D layers hide behind buildings.
    expect(map.getProjection().type).toBe('mercator');
    expect(drawn()).toEqual({ blend: true });

    map.setProjection({ type: 'globe' });
    context().resyncProjection();
    expect(drawn()).toEqual({
      depthCompare: 'always',
      cullMode: 'none',
      blend: true,
    });

    // A prop change of the component while on the globe, then a switch: the
    // switch must keep the new props.
    context().updateLayer(
      'columns',
      cloneable({ parameters: { blend: false } }),
    );
    map.setProjection({ type: 'mercator' });
    context().resyncProjection();
    expect(drawn()).toEqual({ blend: false });
  });

  it('re-syncs the deck view on demand', async () => {
    const map = newMap();
    const { context } = mountOverlay(map, {
      globe: true,
      manageProjection: false,
    });
    await vi.dynamicImportSettled();

    const overlay = context().overlay.value as unknown as {
      _handleStyleChange: ReturnType<typeof vi.fn>;
    };
    expect(overlay._handleStyleChange).not.toHaveBeenCalled();

    context().resyncProjection();

    expect(overlay._handleStyleChange).toHaveBeenCalledTimes(1);
  });

  it('falls back to a repaint when the overlay has no style handler', async () => {
    const map = newMap();
    const { context } = mountOverlay(map, {
      globe: true,
      manageProjection: false,
    });
    await vi.dynamicImportSettled();

    const overlay = context().overlay.value as unknown as {
      _handleStyleChange?: unknown;
    };
    overlay._handleStyleChange = undefined;
    const repaint = vi.spyOn(map, 'triggerRepaint');

    context().resyncProjection();

    expect(repaint).toHaveBeenCalledTimes(1);
  });
});

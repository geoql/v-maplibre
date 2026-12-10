import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import VMap from '../../src/map/VMap.vue';
import { defaultMapOptions, MockMap, MockMapboxOverlay } from '../setup';
import '../setup';

/**
 * `mercatorAboveZoom` switches the projection by zoom with a 0.4 band, keeps
 * the camera and never forces globe above the threshold.
 *
 * MapLibre 6.21 keeps the camera (center, zoom, pitch, bearing) across
 * `setProjection()`, and a running `flyTo()` or `easeTo()` goes on (measured
 * in a browser). So the default mock keeps the camera too. One test makes
 * `setProjection()` move the camera, to prove the restore for a still map.
 */
describe('VMap — mercatorAboveZoom', () => {
  const projections: string[] = [];

  beforeEach(() => {
    const container = document.createElement('div');
    container.id = 'map';
    document.body.appendChild(container);
    projections.length = 0;
    MockMapboxOverlay.constructionCount = 0;

    const setProjection = MockMap.prototype.setProjection;
    vi.spyOn(MockMap.prototype, 'setProjection').mockImplementation(function (
      this: MockMap,
      projection: { type: string | unknown[] },
    ) {
      projections.push(String(projection.type));
      return setProjection.call(this, projection);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  async function flush() {
    await vi.dynamicImportSettled();
    await nextTick();
    await nextTick();
  }

  function mountMap(
    zoom: number,
    props: Record<string, unknown> = {},
    center: [number, number] = [10, 20],
  ) {
    return mount(VMap, {
      props: {
        options: { ...defaultMapOptions, zoom, center },
        projection: 'globe',
        mercatorAboveZoom: 8,
        ...props,
      },
    });
  }

  it('starts on the globe below the threshold and keeps the camera', async () => {
    const wrapper = mountMap(2);
    await flush();

    expect(projections).toEqual(['globe']);
    const map = MockMap.lastInstance!;
    expect(map.getZoom()).toBe(2);
    expect(map.getCenter()).toEqual({ lng: 10, lat: 20 });
    wrapper.unmount();
  });

  it('does not stop a flight that crosses the threshold', async () => {
    const wrapper = mountMap(2);
    await flush();
    const map = MockMap.lastInstance!;
    // In MapLibre each camera setter runs jumpTo(), which stops a running
    // flyTo() or easeTo(): the flight would end at the threshold.
    const setters = (
      ['setCenter', 'setZoom', 'setPitch', 'setBearing'] as const
    ).map((name) => vi.spyOn(map, name));
    map.moving = true;
    // Even if a MapLibre version moved the camera here, the flight sets the
    // camera on its next frame: putting it back would only stop the flight.
    vi.mocked(map.setProjection).mockImplementation(function (
      this: MockMap,
      projection: { type: string | unknown[] },
    ) {
      projections.push(String(projection.type));
      this._setZoomOnly(0);
      return this;
    });

    map._setZoomOnly(8.3);
    map.fire('zoom');

    expect(projections).toEqual(['globe', 'mercator']);
    for (const setter of setters) expect(setter).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('puts back a camera that setProjection() moved, when the map is still', async () => {
    const wrapper = mountMap(2);
    await flush();
    const map = MockMap.lastInstance!;
    vi.mocked(map.setProjection).mockImplementation(function (
      this: MockMap,
      projection: { type: string | unknown[] },
    ) {
      projections.push(String(projection.type));
      this.setCenter([0, 0]);
      this.setZoom(0);
      this.setPitch(0);
      this.setBearing(0);
      return this;
    });
    map.setPitch(30);
    map.setBearing(15);

    map.setZoom(9);
    map.fire('zoom');

    expect(projections).toEqual(['globe', 'mercator']);
    expect(map.getZoom()).toBe(9);
    expect(map.getCenter()).toEqual({ lng: 10, lat: 20 });
    expect(map.getPitch()).toBe(30);
    expect(map.getBearing()).toBe(15);
    wrapper.unmount();
  });

  it('re-syncs the deck view when the style is already on the right projection', async () => {
    // Layers can register before the style loads, when the projection is not
    // known yet; the first evaluation must still give them the right view.
    const repaint = vi.spyOn(MockMap.prototype, 'triggerRepaint');
    const wrapper = mountMap(9);
    await flush();

    expect(projections).toEqual([]);
    expect(repaint).toHaveBeenCalled();
    wrapper.unmount();
  });

  it('does not force globe when the map starts above the threshold', async () => {
    const wrapper = mountMap(9);
    await flush();

    // Mercator is already the projection; nothing to set, and globe is never
    // requested.
    expect(projections).toEqual([]);
    expect(MockMap.lastInstance!.getZoom()).toBe(9);
    wrapper.unmount();
  });

  it('switches by zoom with a band and preserves the camera', async () => {
    const wrapper = mountMap(2);
    await flush();
    const map = MockMap.lastInstance!;
    expect(projections).toEqual(['globe']);

    // 7.99 is below the threshold: globe.
    map.setZoom(7.99);
    map.fire('zoom');
    expect(projections).toEqual(['globe']);

    // 8 is the switch point: mercator.
    map.setZoom(8);
    map.fire('zoom');
    expect(projections).toEqual(['globe', 'mercator']);
    expect(map.getZoom()).toBe(8);

    // Inside the band: mercator stays (7.99 > 8 - 0.4 = 7.6).
    map.setZoom(7.99);
    map.fire('zoom');
    expect(projections).toEqual(['globe', 'mercator']);

    map.setZoom(7.61);
    map.fire('zoom');
    expect(projections).toEqual(['globe', 'mercator']);

    // The bottom of the band: back to globe.
    map.setZoom(7.6);
    map.fire('zoom');
    expect(projections).toEqual(['globe', 'mercator', 'globe']);
    expect(map.getZoom()).toBe(7.6);

    wrapper.unmount();
  });

  it('stops listening to zoom after unmount', async () => {
    const wrapper = mountMap(2);
    await flush();
    const map = MockMap.lastInstance!;
    expect(projections).toEqual(['globe']);

    wrapper.unmount();
    map.setZoom(12);
    map.fire('zoom');

    expect(projections).toEqual(['globe']);
  });

  it('puts a map with projection="globe" on the globe without any deck.gl layer', async () => {
    const wrapper = mountMap(9, { mercatorAboveZoom: undefined });
    await flush();

    // The prop is the projection of the map, not only a deck.gl mode.
    expect(projections).toEqual(['globe']);
    expect(MockMap.lastInstance!.getProjection().type).toBe('globe');
    wrapper.unmount();
  });

  it('leaves a projection expression of the style alone', async () => {
    const expression = [
      'interpolate',
      ['linear'],
      ['zoom'],
      7,
      'vertical-perspective',
      8,
      'mercator',
    ];
    vi.spyOn(MockMap.prototype, 'getProjection').mockReturnValue({
      type: expression,
    });
    const wrapper = mountMap(9, { mercatorAboveZoom: undefined });
    await flush();

    expect(projections).toEqual([]);
    wrapper.unmount();
  });

  it('leaves the projection alone without the prop', async () => {
    const wrapper = mountMap(9, {
      mercatorAboveZoom: undefined,
      projection: 'mercator',
    });
    await flush();
    const map = MockMap.lastInstance!;

    // No zoom band, so no zoom listener and no projection change.
    map.setZoom(2);
    map.fire('zoom');
    map.setZoom(14);
    map.fire('zoom');

    expect(projections).toEqual([]);
    wrapper.unmount();
  });
});

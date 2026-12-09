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
 * The map mock resets the camera inside `setProjection()`, because MapLibre
 * migrates the camera onto the new projection. Without the emulation a missing
 * camera restore would still pass — the mock would simply never move.
 */
describe('VMap — mercatorAboveZoom', () => {
  const projections: string[] = [];

  beforeEach(() => {
    const container = document.createElement('div');
    container.id = 'map';
    document.body.appendChild(container);
    projections.length = 0;
    MockMapboxOverlay.constructionCount = 0;

    vi.spyOn(MockMap.prototype, 'setProjection').mockImplementation(function (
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
    // The mock moved the camera inside setProjection(): this is the restore.
    expect(map.getZoom()).toBe(2);
    expect(map.getCenter()).toEqual({ lng: 10, lat: 20 });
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

  it('leaves the projection alone without the prop', async () => {
    const wrapper = mountMap(9, { mercatorAboveZoom: undefined });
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

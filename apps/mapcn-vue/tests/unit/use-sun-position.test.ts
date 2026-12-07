import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';
import { readonly, ref } from 'vue';
import { useSunPosition } from '../../app/composables/use-sun-position';

// 20 March 2026, 12:00:00 UTC: the sun is over longitude 0.
const SERVER_TIME = Date.UTC(2026, 2, 20, 12, 0, 0);
// Ten minutes later the sun is 2.5 degrees to the west: 357.5.
const CLIENT_TIME = SERVER_TIME + 10 * 60 * 1000;

/**
 * The page prints the sun position as text. The server renders it at one
 * time and the browser hydrates it later. When the two clocks give different
 * text, Vue reports a hydration mismatch. So the first client values must
 * come from the server's clock, which Nuxt sends in the payload (`useState`).
 */
describe('useSunPosition', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('ref', ref);
    vi.stubGlobal('readonly', readonly);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('gives the first values from the time in the payload, not from the clock', () => {
    // The payload holds the server's render time; the factory is not used.
    vi.stubGlobal('useState', () => ref(SERVER_TIME));
    vi.setSystemTime(CLIENT_TIME);

    const { sunAzimuth } = useSunPosition();
    expect(sunAzimuth.value).toBe(0);
  });

  it('puts the current time in the payload on the first render', () => {
    const payload: number[] = [];
    vi.stubGlobal('useState', (_key: string, init: () => number) => {
      payload.push(init());
      return ref(payload[0]);
    });
    vi.setSystemTime(SERVER_TIME);

    const { sunAzimuth } = useSunPosition();
    expect(payload).toEqual([SERVER_TIME]);
    expect(sunAzimuth.value).toBe(0);
  });

  it('uses the clock again on refresh()', () => {
    vi.stubGlobal('useState', () => ref(SERVER_TIME));
    vi.setSystemTime(CLIENT_TIME);

    const { sunAzimuth, refresh } = useSunPosition();
    refresh();
    expect(sunAzimuth.value).toBe(357.5);
  });
});

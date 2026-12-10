import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import VControlTime from '../../src/controls/time/VControlTime.vue';
import { useTimeSteps } from '../../src/controls/time/use-time-steps';
import type {
  UseTimeStepsOptions,
  UseTimeStepsReturn,
} from '../../src/controls/time/types';
import { MapKey } from '../../src/utils/symbols';
import '../setup';

const DAYS = ['Mon 12', 'Tue 13', 'Wed 14', 'Thu 15'];

function mountSteps(options: UseTimeStepsOptions): UseTimeStepsReturn {
  let api: UseTimeStepsReturn | undefined;
  mount(
    defineComponent({
      setup() {
        api = useTimeSteps(options);
        return () => h('div');
      },
    }),
  );
  if (!api) throw new Error('composable did not run');
  return api;
}

function setReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        matches: query.includes('prefers-reduced-motion') ? reduce : false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

const originalMatchMedia = window.matchMedia;

describe('useTimeSteps', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts at step 0 with its label', () => {
    const t = mountSteps({ steps: DAYS });
    expect(t.index.value).toBe(0);
    expect(t.label.value).toBe('Mon 12');
    expect(t.count.value).toBe(4);
  });

  it('reads labels from object steps', () => {
    const t = mountSteps({
      steps: [
        { label: 'Day 1', value: '2026-12-12' },
        { label: 'Day 2', value: '2026-12-13' },
      ],
    });
    t.next();
    expect(t.label.value).toBe('Day 2');
    expect(t.step.value).toEqual({ label: 'Day 2', value: '2026-12-13' });
  });

  it('clamps next / prev / goTo to the step range', () => {
    const t = mountSteps({ steps: DAYS });
    t.prev();
    expect(t.index.value).toBe(0);
    t.goTo(10);
    expect(t.index.value).toBe(3);
    t.next();
    expect(t.index.value).toBe(3);
    t.first();
    expect(t.index.value).toBe(0);
    t.last();
    expect(t.index.value).toBe(3);
  });

  it('advances one step per interval while playing and stops at the end', () => {
    const t = mountSteps({ steps: DAYS, interval: 500 });
    t.play();
    vi.advanceTimersByTime(499);
    expect(t.index.value).toBe(0);
    vi.advanceTimersByTime(1);
    expect(t.index.value).toBe(1);
    vi.advanceTimersByTime(1000);
    expect(t.index.value).toBe(3);
    vi.advanceTimersByTime(500);
    expect(t.index.value).toBe(3);
    expect(t.playing.value).toBe(false);
  });

  it('wraps to the first step when loop is on', () => {
    const t = mountSteps({ steps: DAYS, interval: 100, loop: true });
    t.goTo(3);
    t.play();
    vi.advanceTimersByTime(100);
    expect(t.index.value).toBe(0);
    expect(t.playing.value).toBe(true);
  });

  it('restarts from the first step when play is pressed on the last one', () => {
    const t = mountSteps({ steps: DAYS, interval: 100 });
    t.last();
    t.play();
    expect(t.index.value).toBe(0);
    vi.advanceTimersByTime(100);
    expect(t.index.value).toBe(1);
  });

  it('pause stops the timer', () => {
    const t = mountSteps({ steps: DAYS, interval: 100 });
    t.play();
    vi.advanceTimersByTime(100);
    t.pause();
    vi.advanceTimersByTime(1000);
    expect(t.index.value).toBe(1);
  });

  it('writes to controlled index and playing refs', () => {
    const index = ref(2);
    const playing = ref(false);
    const t = mountSteps({ steps: DAYS, index, playing, interval: 100 });
    expect(t.label.value).toBe('Wed 14');
    t.toggle();
    expect(playing.value).toBe(true);
    vi.advanceTimersByTime(100);
    expect(index.value).toBe(3);
  });

  // Steps often load after the control mounts. A timer has nothing to do
  // until there are two steps, and must start when they arrive.
  it('runs no timer with fewer than two steps and starts when steps arrive', () => {
    const steps = ref<string[]>([]);
    const playing = ref(true);
    const t = mountSteps({ steps, playing, loop: true, interval: 100 });
    expect(vi.getTimerCount()).toBe(0);

    steps.value = DAYS;
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(200);
    expect(t.index.value).toBe(2);
  });

  it('brings a controlled index back in range when the list gets shorter', async () => {
    const steps = ref(DAYS);
    const index = ref(3);
    const t = mountSteps({ steps, index });
    steps.value = ['Mon 12', 'Tue 13'];
    await nextTick();
    expect(index.value).toBe(1);
    expect(t.label.value).toBe('Tue 13');
  });

  // An empty list means the steps are still loading. The index must wait
  // for them, for example a day restored from the URL.
  it('keeps a controlled index while the list is empty', async () => {
    const steps = ref<string[]>([]);
    const index = ref(3);
    const t = mountSteps({ steps, index });
    await nextTick();
    expect(index.value).toBe(3);
    steps.value = DAYS;
    await nextTick();
    expect(t.label.value).toBe('Thu 15');
  });

  // Nothing unmounts on the server, so a timer there would never stop.
  it('runs no timer on the server', () => {
    vi.stubGlobal('window', undefined);
    useTimeSteps({ steps: DAYS, playing: ref(true), interval: 100 });
    vi.unstubAllGlobals();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('VControlTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setReducedMotion(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    window.matchMedia = originalMatchMedia;
  });

  it('adds itself as a map control in a corner', () => {
    const map = { addControl: vi.fn(), removeControl: vi.fn() };
    mount(VControlTime, {
      props: { steps: DAYS, position: 'bottom-right' },
      global: { provide: { [MapKey as symbol]: ref(map) } },
    });
    expect(map.addControl).toHaveBeenCalledWith(
      expect.anything(),
      'bottom-right',
    );
  });

  it('renders inline without a map and without addControl', () => {
    const map = { addControl: vi.fn(), removeControl: vi.fn() };
    const inMap = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline' },
      global: { provide: { [MapKey as symbol]: ref(map) } },
    });
    expect(map.addControl).not.toHaveBeenCalled();
    expect(inMap.classes()).toContain('is-inline');

    const noMap = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline' },
    });
    expect(noMap.find('.v-time-control-label').text()).toBe('Mon 12');
  });

  it('exposes the slider to assistive tech with the step label', () => {
    const wrapper = mount(VControlTime, {
      props: { steps: DAYS, modelValue: 1, position: 'inline', title: 'Day' },
    });
    const slider = wrapper.get('input[type="range"]');
    expect(slider.attributes('min')).toBe('0');
    expect(slider.attributes('max')).toBe('3');
    expect(slider.attributes('aria-label')).toBe('Day');
    expect(slider.attributes('aria-valuetext')).toBe('Tue 13');
  });

  it('emits update:modelValue and change when the slider moves', async () => {
    const wrapper = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline' },
    });
    const slider = wrapper.get('input[type="range"]');
    (slider.element as HTMLInputElement).value = '2';
    await slider.trigger('input');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2]);
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      { index: 2, step: 'Wed 14', label: 'Wed 14' },
    ]);
  });

  it('plays and pauses from the button and announces steps politely', async () => {
    const wrapper = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline', interval: 200 },
    });
    const button = wrapper.get('.v-time-control-play');
    expect(button.attributes('aria-label')).toBe('Play');

    await button.trigger('click');
    expect(wrapper.emitted('play')).toHaveLength(1);
    expect(button.attributes('aria-label')).toBe('Pause');

    vi.advanceTimersByTime(200);
    await nextTick();
    const live = wrapper.get('[aria-live="polite"]');
    expect(live.text()).toBe('Tue 13');

    await button.trigger('click');
    expect(wrapper.emitted('pause')).toHaveLength(1);
    expect(wrapper.emitted('update:playing')?.at(-1)).toEqual([false]);
  });

  it('autoplays only when reduced motion is not requested', () => {
    const played = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline', autoplay: true },
    });
    expect(played.emitted('play')).toHaveLength(1);

    setReducedMotion(true);
    const still = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline', autoplay: true },
    });
    expect(still.emitted('play')).toBeUndefined();
  });

  it('shows every step label up to maxTickLabels, else first and last', () => {
    const few = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline' },
    });
    expect(few.findAll('.v-time-control-tick').map((t) => t.text())).toEqual(
      DAYS,
    );
    const many = mount(VControlTime, {
      props: { steps: DAYS, position: 'inline', maxTickLabels: 3 },
    });
    expect(many.findAll('.v-time-control-tick').map((t) => t.text())).toEqual([
      'Mon 12',
      'Thu 15',
    ]);
  });

  it('shows one tick for one step, also when maxTickLabels is lower', () => {
    const wrapper = mount(VControlTime, {
      props: { steps: ['Only'], position: 'inline', maxTickLabels: 0 },
    });
    expect(
      wrapper.findAll('.v-time-control-tick').map((t) => t.text()),
    ).toEqual(['Only']);
  });

  // Hourly steps repeat their labels across days.
  it('renders steps that share a label', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper = mount(VControlTime, {
      props: { steps: ['00:00', '12:00', '00:00'], position: 'inline' },
    });
    await wrapper.setProps({ steps: ['12:00', '00:00', '00:00', '12:00'] });
    const duplicateKeys = warn.mock.calls.filter((call) =>
      /duplicate keys/i.test(String(call[0])),
    );
    warn.mockRestore();
    expect(duplicateKeys).toEqual([]);
    expect(
      wrapper.findAll('.v-time-control-tick').map((t) => t.text()),
    ).toEqual(['12:00', '00:00', '00:00', '12:00']);
  });

  it('stops the timer on unmount', async () => {
    const onUpdate = vi.fn();
    const wrapper = mount(VControlTime, {
      props: {
        steps: DAYS,
        position: 'inline',
        interval: 100,
        'onUpdate:modelValue': onUpdate,
      },
    });
    await wrapper.get('.v-time-control-play').trigger('click');
    wrapper.unmount();
    vi.advanceTimersByTime(1000);
    expect(onUpdate).not.toHaveBeenCalled();
  });
});

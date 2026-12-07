import { computed, onScopeDispose, ref, toValue, watch } from 'vue';
import type {
  TimeStep,
  UseTimeStepsOptions,
  UseTimeStepsReturn,
} from './types';

/** The display label of a step. */
export function timeStepLabel(step: TimeStep | undefined): string {
  if (step === undefined) return '';
  return typeof step === 'string' ? step : step.label;
}

/**
 * Index and play state over a list of discrete time steps. `VControlTime`
 * uses it; use it directly to drive your own time UI.
 */
export function useTimeSteps(options: UseTimeStepsOptions): UseTimeStepsReturn {
  const localIndex = ref(0);
  const localPlaying = ref(false);

  const steps = computed(() => toValue(options.steps));
  const count = computed(() => steps.value.length);
  const clamp = (i: number) =>
    Math.min(Math.max(Math.round(i), 0), Math.max(count.value - 1, 0));

  const index = computed<number>({
    get: () => clamp(options.index ? options.index.value : localIndex.value),
    set: (value) => {
      const next = clamp(value);
      localIndex.value = next;
      if (options.index) options.index.value = next;
    },
  });

  const playing = computed<boolean>({
    get: () => (options.playing ? options.playing.value : localPlaying.value),
    set: (value) => {
      localPlaying.value = value;
      if (options.playing) options.playing.value = value;
    },
  });

  const step = computed(() => steps.value[index.value]);
  const label = computed(() => timeStepLabel(step.value));
  const isLast = () => index.value >= count.value - 1;

  const goTo = (i: number) => {
    index.value = i;
  };
  const next = () => goTo(index.value + 1);
  const prev = () => goTo(index.value - 1);
  const first = () => goTo(0);
  const last = () => goTo(count.value - 1);

  const play = () => {
    if (count.value < 2) return;
    // Pressing play on the last step of a non-looping series starts over.
    if (isLast() && !toValue(options.loop ?? false)) first();
    playing.value = true;
  };
  const pause = () => {
    playing.value = false;
  };
  const toggle = () => (playing.value ? pause() : play());

  let timer: ReturnType<typeof setInterval> | null = null;
  const stopTimer = () => {
    if (timer !== null) clearInterval(timer);
    timer = null;
  };
  const tick = () => {
    if (!isLast()) next();
    else if (toValue(options.loop ?? false)) first();
    else pause();
  };
  watch(
    [playing, () => toValue(options.interval ?? 1000)],
    ([isPlaying, interval]) => {
      stopTimer();
      if (isPlaying) timer = setInterval(tick, interval);
    },
    { immediate: true, flush: 'sync' },
  );
  onScopeDispose(stopTimer);

  return {
    index,
    step,
    label,
    count,
    playing,
    play,
    pause,
    toggle,
    next,
    prev,
    first,
    last,
    goTo,
  };
}

import type { FloodChartBar, FloodTimeSliderProps } from '~/types/flood';

const TICK_BASE_MS = 500;
const SPEED_OPTIONS = [0.5, 1, 2, 4];
const MIN_SPAN = 2;
const MAX_SPAN = 5;

/** Playback, brush drag and bar chart state of `examples/flood/TimeSlider.vue`. */
export function useFloodTimeSlider(
  props: FloodTimeSliderProps,
  emit: (event: 'update:modelValue', value: number[]) => void,
) {
  const isPlaying = ref(false);
  const playbackSpeed = ref(1);
  const sliderRef = ref<HTMLElement | null>(null);
  let timerId: ReturnType<typeof setInterval> | null = null;

  /** The [start, end] year window; falls back to the full extent if unset. */
  const range = computed<[number, number]>(() => [
    props.modelValue[0] ?? props.min,
    props.modelValue[1] ?? props.max,
  ]);

  const rangeLabel = computed(() => {
    const [start, end] = range.value;
    if (start === end) return `${start}`;
    return `${start} – ${end}`;
  });

  const isFiltered = computed(
    () => range.value[0] !== props.min || range.value[1] !== props.max,
  );

  const playbackProgress = computed(() => {
    const span = props.max - props.min;
    if (span === 0) return 100;
    return Math.round(((range.value[1] - props.min) / span) * 100);
  });

  // Bar chart computeds
  const maxCount = computed(() => {
    if (props.yearCounts.length === 0) return 1;
    return Math.max(...props.yearCounts, 1);
  });

  const bars = computed<FloodChartBar[]>(() => {
    const counts = props.yearCounts;
    if (counts.length === 0) return [];
    const n = counts.length;
    const peak = maxCount.value;
    const barWidth = 100 / n;
    const gap = barWidth * 0.12;
    return counts.map((count, i) => {
      const year = props.min + i;
      return {
        year,
        x: i * barWidth + gap / 2,
        width: barWidth - gap,
        y: 100 - (count / peak) * 100,
        height: (count / peak) * 100,
        selected: year >= range.value[0] && year <= range.value[1],
      };
    });
  });

  // Playback controls
  function clearTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startPlayback() {
    isPlaying.value = true;
    const [start, end] = range.value;
    if (end >= props.max) {
      const span = end - start;
      emit('update:modelValue', [props.min, props.min + span]);
    }
    clearTimer();
    timerId = setInterval(() => {
      const [s, e] = range.value;
      if (e >= props.max) {
        stopPlayback();
        return;
      }
      emit('update:modelValue', [s + 1, e + 1]);
    }, TICK_BASE_MS / playbackSpeed.value);
  }

  function stopPlayback() {
    isPlaying.value = false;
    clearTimer();
  }

  function togglePlay() {
    if (isPlaying.value) {
      stopPlayback();
    } else {
      startPlayback();
    }
  }

  function resetPlayback() {
    stopPlayback();
    const defaultEnd = Math.min(new Date().getFullYear(), props.max);
    const defaultStart = Math.max(defaultEnd - MIN_SPAN, props.min);
    emit('update:modelValue', [defaultStart, defaultEnd]);
  }

  function setSpeed(speed: number) {
    playbackSpeed.value = speed;
    if (isPlaying.value) {
      clearTimer();
      startPlayback();
    }
  }

  function handleSliderUpdate(value: number[] | undefined) {
    if (isPlaying.value) stopPlayback();

    if (!value) return;
    let [newStart, newEnd] = value;
    if (newStart === undefined || newEnd === undefined) return;
    const span = newEnd - newStart;

    if (span > MAX_SPAN) {
      const [oldStart] = range.value;
      if (newStart !== oldStart) {
        newEnd = Math.min(newStart + MAX_SPAN, props.max);
      } else {
        newStart = Math.max(newEnd - MAX_SPAN, props.min);
      }
    }

    emit('update:modelValue', [newStart, newEnd]);
  }

  // Brush drag: grab the range bar and slide the entire window
  function setupBrushDrag() {
    if (!sliderRef.value) return;
    const rangeEl = sliderRef.value.querySelector<HTMLElement>(
      '[data-slot="slider-range"]',
    );
    const trackEl = sliderRef.value.querySelector<HTMLElement>(
      '[data-slot="slider-track"]',
    );
    if (!rangeEl || !trackEl) return;

    let startX = 0;
    let startValues: [number, number] = [0, 0];

    function onPointerDown(e: PointerEvent) {
      e.stopPropagation();
      if (isPlaying.value) stopPlayback();
      startX = e.clientX;
      startValues = [range.value[0], range.value[1]];
      rangeEl!.setPointerCapture(e.pointerId);
      rangeEl!.addEventListener('pointermove', onPointerMove);
      rangeEl!.addEventListener('pointerup', onPointerUp);
    }

    function onPointerMove(e: PointerEvent) {
      const trackWidth = trackEl!.getBoundingClientRect().width;
      if (trackWidth === 0) return;
      const deltaX = e.clientX - startX;
      const totalRange = props.max - props.min;
      const deltaYears = Math.round((deltaX / trackWidth) * totalRange);
      if (deltaYears === 0) return;

      const span = startValues[1] - startValues[0];
      let newStart = startValues[0] + deltaYears;
      let newEnd = newStart + span;

      if (newStart < props.min) {
        newStart = props.min;
        newEnd = newStart + span;
      }
      if (newEnd > props.max) {
        newEnd = props.max;
        newStart = newEnd - span;
      }

      emit('update:modelValue', [newStart, newEnd]);
    }

    function onPointerUp(e: PointerEvent) {
      rangeEl!.releasePointerCapture(e.pointerId);
      rangeEl!.removeEventListener('pointermove', onPointerMove);
      rangeEl!.removeEventListener('pointerup', onPointerUp);
    }

    rangeEl.addEventListener('pointerdown', onPointerDown);

    return () => {
      rangeEl.removeEventListener('pointerdown', onPointerDown);
    };
  }

  let cleanupDrag: (() => void) | undefined;

  onMounted(() => {
    nextTick(() => {
      cleanupDrag = setupBrushDrag();
    });
  });

  onBeforeUnmount(() => {
    clearTimer();
    cleanupDrag?.();
  });

  return {
    sliderRef,
    isPlaying,
    playbackSpeed,
    speedOptions: SPEED_OPTIONS,
    minSpan: MIN_SPAN,
    rangeLabel,
    isFiltered,
    playbackProgress,
    bars,
    handleSliderUpdate,
    togglePlay,
    resetPlayback,
    setSpeed,
  };
}

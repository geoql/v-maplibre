<script setup lang="ts">
  /**
   * Step through discrete times (forecast days, hours, years): a slider over
   * the steps, play / pause, step labels. A map-corner control, or
   * `position="inline"` to render inside any container (no map needed).
   */
  import { computed, inject, onMounted, ref, toRef, watch } from 'vue';
  import { MapKey } from '../../utils';
  import { useMapControl, type ControlPlacement } from '../_shared';
  import { timeStepLabel, useTimeSteps } from './use-time-steps';
  import type { TimeStep, TimeStepChange } from './types';

  const props = withDefaults(
    defineProps<{
      steps: TimeStep[];
      /** Milliseconds per step while playing. */
      interval?: number;
      /** After the last step, go back to the first. */
      loop?: boolean;
      /** Start playing on mount, unless the user asked for reduced motion. */
      autoplay?: boolean;
      /** A map corner, or `'inline'` to render in place (no map needed). */
      position?: ControlPlacement;
      /** Header text and the slider's accessible name. */
      title?: string;
      /** Show every step label up to this many steps, else first and last. */
      maxTickLabels?: number;
      playLabel?: string;
      pauseLabel?: string;
    }>(),
    {
      interval: 1000,
      loop: false,
      autoplay: false,
      position: 'bottom-left',
      title: 'Time',
      maxTickLabels: 7,
      playLabel: 'Play',
      pauseLabel: 'Pause',
    },
  );

  const indexModel = defineModel<number>({ default: 0 });
  const playingModel = defineModel<boolean>('playing', { default: false });

  const emit = defineEmits<{
    change: [change: TimeStepChange];
    play: [];
    pause: [];
  }>();

  const time = useTimeSteps({
    steps: toRef(props, 'steps'),
    index: indexModel,
    playing: playingModel,
    interval: toRef(props, 'interval'),
    loop: toRef(props, 'loop'),
  });
  const { index, label, count, playing } = time;

  const rootRef = ref<HTMLElement | null>(null);
  const map = inject(MapKey, null);
  // `useMapControl` does nothing for `'inline'`.
  if (map) useMapControl(map, rootRef, props.position);

  // Steps reached by playback are announced; a slider move is already read
  // out through aria-valuetext.
  const announcement = ref('');

  watch(index, (i) => {
    const step = props.steps[i];
    if (step === undefined) return;
    emit('change', { index: i, step, label: timeStepLabel(step) });
    if (playing.value) announcement.value = timeStepLabel(step);
  });

  watch(playing, (isPlaying) => (isPlaying ? emit('play') : emit('pause')), {
    flush: 'sync',
  });

  onMounted(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (props.autoplay && !reduce) time.play();
  });

  // Each tick keeps the index of its step: two steps can share a label, so
  // the label alone is not a key.
  const ticks = computed(() => {
    const all = props.steps.map((step, stepIndex) => ({
      stepIndex,
      label: timeStepLabel(step),
    }));
    if (all.length <= Math.max(props.maxTickLabels, 1)) return all;
    return all.filter(
      (tick) => tick.stepIndex === 0 || tick.stepIndex === all.length - 1,
    );
  });

  const onInput = (event: Event) => {
    if (event.target instanceof HTMLInputElement) {
      time.goTo(Number(event.target.value));
    }
  };
</script>

<template>
  <div
    ref="rootRef"
    class="v-time-control"
    :class="{ 'is-inline': position === 'inline' }"
  >
    <div class="v-time-control-header">
      <span class="v-time-control-title">{{ title }}</span>
      <span class="v-time-control-label">{{ label }}</span>
    </div>
    <div class="v-time-control-row">
      <button
        type="button"
        class="v-time-control-play"
        :aria-label="playing ? pauseLabel : playLabel"
        :disabled="count < 2"
        @click="time.toggle"
      >
        <svg v-if="playing" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="4" y="3" width="3" height="10" rx="0.5" />
          <rect x="9" y="3" width="3" height="10" rx="0.5" />
        </svg>
        <svg v-else viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M5 3.5v9a.5.5 0 0 0 .76.43l7.2-4.5a.5.5 0 0 0 0-.86l-7.2-4.5A.5.5 0 0 0 5 3.5Z"
          />
        </svg>
      </button>
      <div class="v-time-control-track">
        <input
          type="range"
          class="v-time-control-slider"
          min="0"
          :max="Math.max(count - 1, 0)"
          step="1"
          :value="index"
          :aria-label="title"
          :aria-valuetext="label"
          @input="onInput"
        />
        <div class="v-time-control-ticks" aria-hidden="true">
          <span
            v-for="tick in ticks"
            :key="tick.stepIndex"
            class="v-time-control-tick"
            >{{ tick.label }}</span
          >
        </div>
      </div>
    </div>
    <span class="v-time-control-sr-only" aria-live="polite">{{
      announcement
    }}</span>
    <slot></slot>
  </div>
</template>

<style>
  .v-time-control {
    min-width: 220px;
    max-width: 360px;
    margin: 10px;
    padding: 8px 10px;
    background: var(--color-card, #fff);
    color: var(--color-card-foreground, #111827);
    border: 1px solid var(--color-border, #e5e7eb);
    border-radius: var(--radius, 0.5rem);
    font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
    font-size: 12px;
    /* Required: MapLibre control containers have pointer-events:none */
    pointer-events: auto;
  }

  .v-time-control.is-inline {
    min-width: 0;
    max-width: none;
    margin: 0;
  }

  .v-time-control-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }

  .v-time-control-title {
    font-size: 11px;
    font-weight: 500;
    color: var(--color-muted-foreground, #6b7280);
  }

  .v-time-control-label {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .v-time-control-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }

  .v-time-control-play {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 1px solid var(--color-border, #e5e7eb);
    border-radius: calc(var(--radius, 0.5rem) - 2px);
    background: var(--color-background, #fff);
    color: var(--color-foreground, #111827);
    cursor: pointer;
  }

  .v-time-control-play svg {
    width: 14px;
    height: 14px;
    fill: currentColor;
  }

  .v-time-control-play:hover:not(:disabled) {
    background: var(--color-accent, #f3f4f6);
  }

  .v-time-control-play:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .v-time-control-play:focus-visible,
  .v-time-control-slider:focus-visible {
    outline: 2px solid var(--color-ring, var(--color-primary, #3b82f6));
    outline-offset: 2px;
  }

  .v-time-control-track {
    flex: 1;
    min-width: 0;
  }

  .v-time-control-slider {
    width: 100%;
    margin: 8px 0 4px;
    accent-color: var(--color-primary, #3b82f6);
    cursor: pointer;
  }

  .v-time-control-ticks {
    display: flex;
    justify-content: space-between;
    gap: 4px;
    font-size: 10px;
    color: var(--color-muted-foreground, #6b7280);
    font-variant-numeric: tabular-nums;
  }

  .v-time-control-tick {
    white-space: nowrap;
  }

  .v-time-control-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
</style>

import type {
  ComputedRef,
  MaybeRefOrGetter,
  Ref,
  WritableComputedRef,
} from 'vue';
import type { ControlPosition } from 'maplibre-gl';

/** One step of a time series: a label, or a label with any value you need. */
export type TimeStep = string | { label: string; value?: unknown };

/** A map corner, or `'inline'` to render where the component is placed. */
export type TimeControlPosition = ControlPosition | 'inline';

export interface TimeStepChange {
  index: number;
  step: TimeStep;
  label: string;
}

export interface UseTimeStepsOptions {
  steps: MaybeRefOrGetter<TimeStep[]>;
  /** Controlled step index. */
  index?: Ref<number>;
  /** Controlled play state. */
  playing?: Ref<boolean>;
  /** Milliseconds per step while playing. Default `1000`. */
  interval?: MaybeRefOrGetter<number>;
  /** After the last step, go back to the first. Default `false`. */
  loop?: MaybeRefOrGetter<boolean>;
}

export interface UseTimeStepsReturn {
  index: WritableComputedRef<number>;
  step: ComputedRef<TimeStep | undefined>;
  label: ComputedRef<string>;
  count: ComputedRef<number>;
  playing: WritableComputedRef<boolean>;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  first: () => void;
  last: () => void;
  goTo: (index: number) => void;
}

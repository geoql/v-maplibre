<script setup lang="ts">
  import type { GrrrAnnualPeaksChartProps } from '~/types/grrr';

  const props = defineProps<GrrrAnnualPeaksChartProps>();

  const year = defineModel<number | null>('year', { required: true });

  const { width, height, bars, lines } = useGrrrAnnualPeaksChart(props, year);

  function selectYear(value: number): void {
    year.value = value;
  }
</script>

<template>
  <div class="px-3 py-2.5">
    <p
      class="mb-2 font-mono text-2xs font-medium uppercase tracking-caps text-muted-foreground"
    >
      Annual peaks · click a year
    </p>
    <svg
      :viewBox="`-2 0 ${width + 6} ${height + 12}`"
      class="w-full overflow-visible"
      role="img"
      aria-label="Highest daily flow per year, with 2, 20 and 100-year flood levels"
    >
      <ExamplesGrrrLevelLine
        v-for="line in lines"
        :key="line.key"
        :y="line.y"
        :width="width"
        :label="line.label"
      />
      <rect
        v-for="bar in bars"
        :key="bar.year"
        :x="bar.x"
        :y="bar.y"
        :width="bar.width"
        :height="bar.height"
        :class="bar.classes"
        stroke-width="1"
        class="cursor-pointer transition-opacity hover:opacity-80"
        @click="selectYear(bar.year)"
      >
        <title>{{ bar.title }}</title>
      </rect>
      <text :y="height + 10" class="fill-muted-foreground font-mono text-4xs">
        {{ peaks[0]?.year }}
      </text>
      <text
        :x="width"
        :y="height + 10"
        text-anchor="end"
        class="fill-muted-foreground font-mono text-4xs"
      >
        {{ peaks.at(-1)?.year }}
      </text>
    </svg>
  </div>
</template>

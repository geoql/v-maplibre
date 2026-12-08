<script setup lang="ts">
  import type { TroopNavElevationProfileProps } from '~/types/defense-troop-nav';

  const props = defineProps<TroopNavElevationProfileProps>();

  const SVG_WIDTH = 220;
  const SVG_HEIGHT = 80;

  const sparklinePath = computed(() => {
    const pts = props.elevationProfile;
    if (pts.length < 2) return '';

    const maxDist = pts[pts.length - 1]!.distance;
    const alts = pts.map((p) => p.altitude);
    const minAlt = Math.min(...alts);
    const maxAlt = Math.max(...alts);
    const altRange = maxAlt - minAlt || 1;

    const padding = 4;
    const w = SVG_WIDTH - padding * 2;
    const h = SVG_HEIGHT - padding * 2;

    return pts
      .map((p, i) => {
        const x = padding + (maxDist > 0 ? (p.distance / maxDist) * w : 0);
        const y = padding + h - ((p.altitude - minAlt) / altRange) * h;
        return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  });
</script>

<template>
  <div v-if="elevationProfile.length > 1" class="space-y-2">
    <Separator />
    <h3 class="text-sm font-semibold">Elevation Profile</h3>
    <div class="rounded-md bg-muted/30 p-2">
      <svg
        :width="SVG_WIDTH"
        :height="SVG_HEIGHT"
        class="w-full"
        :viewBox="`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`"
        preserveAspectRatio="none"
      >
        <path
          :d="sparklinePath"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          class="text-success"
        />
      </svg>
    </div>
  </div>
</template>

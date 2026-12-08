<script setup lang="ts">
  import type {
    BattlefieldMissionTimelineEmits,
    BattlefieldMissionTimelineProps,
  } from '~/types/defense-terrain';

  defineProps<BattlefieldMissionTimelineProps>();

  const emit = defineEmits<BattlefieldMissionTimelineEmits>();

  function handleSeek(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const pct = ((event.clientX - rect.left) / rect.width) * 100;
    emit('seek', pct);
  }
</script>

<template>
  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Mission Phase</h3>
    <div class="flex gap-1">
      <div
        v-for="phase in missionPhases"
        :key="phase.phase"
        :title="phase.label"
        class="flex-1 truncate rounded-md px-1.5 py-1 text-center text-2xs font-medium transition-colors"
        :class="
          currentPhase.phase === phase.phase
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground'
        "
      >
        {{ phase.label }}
      </div>
    </div>
  </div>

  <div class="space-y-2">
    <h3 class="text-sm font-semibold">Timeline</h3>
    <div
      class="h-2 w-full cursor-pointer overflow-hidden rounded-full bg-muted"
      @click="handleSeek"
    >
      <div
        class="h-full rounded-full bg-primary transition-all"
        :style="{ width: `${progress}%` }"
      ></div>
    </div>
    <p class="text-right text-xs text-muted-foreground">
      {{ Math.round(progress) }}%
    </p>
  </div>
</template>

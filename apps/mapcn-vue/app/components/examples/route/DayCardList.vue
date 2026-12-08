<script setup lang="ts">
  import type { RouteDayCardListProps } from '~/types/route';

  defineProps<RouteDayCardListProps>();
</script>

<template>
  <div class="border-t border-border">
    <div
      v-for="day in days"
      :key="`day-${day.day}`"
      class="border-b border-border last:border-b-0"
    >
      <button
        class="flex w-full items-center justify-between p-3 text-left transition-colors hover:bg-muted/50"
        @click="toggleDay(day.day)"
      >
        <div class="flex items-center gap-2">
          <div
            class="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary dark:text-primary"
          >
            {{ day.day }}
          </div>
          <span class="text-sm font-medium"
            >Day {{ day.day }}: {{ day.title }}</span
          >
        </div>
        <Icon name="lucide:chevron-down" :class="chevronClass(day.day)" />
      </button>

      <div v-show="expandedDays.has(day.day)" class="border-t border-border">
        <div class="divide-y divide-border">
          <div
            v-for="(activity, actIndex) in day.activities"
            :key="`activity-${day.day}-${actIndex}`"
            class="flex items-center gap-2 px-3 py-2"
          >
            <Icon
              name="lucide:arrow-right"
              class="size-3 shrink-0 text-muted-foreground"
            />
            <span class="flex-1 text-xs">{{ activity.name }}</span>
            <span :class="badgeClass(activity.type)">
              <Icon :name="badgeClasses(activity.type).icon" class="size-2.5" />
              {{ activity.type }}
            </span>
            <span class="shrink-0 text-2xs text-muted-foreground tabular-nums">
              {{ activity.time }}
            </span>
          </div>
        </div>

        <div
          class="flex items-center justify-between border-t border-border bg-muted/30 px-3 py-2"
        >
          <div class="flex items-center gap-1.5 text-xs">
            <Icon name="lucide:bed" class="size-3 text-muted-foreground" />
            <span class="text-muted-foreground">Stay:</span>
            <span class="font-medium">{{ day.stay.name }}</span>
          </div>
          <span class="text-xs font-semibold text-primary dark:text-primary">
            {{ day.stay.price }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

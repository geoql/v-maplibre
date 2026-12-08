<script setup lang="ts">
  import { Button } from '#shell/components/ui/button';
  import type { ApiPassNoticeProps } from '~/types/api-pass';

  const props = withDefaults(defineProps<ApiPassNoticeProps>(), {
    variant: 'bar',
  });

  const { visible, message, frame, reload } = useApiPassNotice(
    () => props.variant,
  );
</script>

<template>
  <!-- In the flow, so it covers no control and no panel. Server HTML holds a
    comment only, `visible` is false there. `bar` is for above a map, `card`
    for a page's column (the frames are in the composable). -->
  <Transition
    appear
    enter-active-class="transition-opacity duration-200 ease-out motion-reduce:transition-none"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
  >
    <div v-if="visible" role="status" aria-live="polite" :class="frame">
      <!-- Phone: the title and the button share a line, the message has the
        full width below. md: the two texts are one block beside the button. -->
      <div class="contents md:block md:min-w-0 md:space-y-1">
        <p
          class="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-medium text-foreground"
        >
          <Icon
            name="lucide:cloud-off"
            class="size-3.5 shrink-0 text-warning"
            aria-hidden="true"
          />
          Live data is off
        </p>
        <p class="order-last basis-full text-xs/relaxed text-muted-foreground">
          {{ message }}
        </p>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outline"
        class="shrink-0 shadow-none"
        @click="reload"
      >
        Reload
      </Button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
  import { Button } from '#shell/components/ui/button';

  const { visible, message, reload } = useApiPassNotice();
</script>

<template>
  <!-- A bar above the map, in the flow: it covers no control and no panel of
    a page. Server HTML holds a comment only, `visible` is false there.
    md: the floating toolbar lies over the left of the bar, so it keeps clear. -->
  <Transition
    appear
    enter-active-class="transition-opacity duration-200 ease-out motion-reduce:transition-none"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
  >
    <div
      v-if="visible"
      role="status"
      aria-live="polite"
      class="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border bg-background px-3 py-2.5 md:flex-nowrap md:justify-start md:pl-44 lg:pl-3"
    >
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

<script setup lang="ts">
  import type { AppSidebarFooterEmits } from '~/types/components';
  import { SidebarFooter } from '#shell/components/ui/sidebar';

  const emit = defineEmits<AppSidebarFooterEmits>();
</script>

<template>
  <SidebarFooter class="border-t border-sidebar-border px-4 py-3">
    <div class="flex items-center gap-1">
      <a
        href="https://github.com/geoql/v-maplibre"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex size-8 items-center justify-center rounded-md text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
      >
        <Icon name="simple-icons:github" class="size-4" />
        <span class="sr-only">GitHub</span>
      </a>
      <button
        type="button"
        class="inline-flex size-8 items-center justify-center rounded-md text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
        @click="emit('toggleTheme')"
      >
        <!-- Both icons render; CSS picks one from the `.dark` class, so
          server and client markup match in every mode. -->
        <span class="contents dark:hidden">
          <Icon name="lucide:moon" class="size-4" />
        </span>
        <span class="hidden dark:contents">
          <Icon name="lucide:sun" class="size-4" />
        </span>
        <span class="sr-only">Toggle theme</span>
      </button>
    </div>
  </SidebarFooter>
</template>

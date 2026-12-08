<script setup lang="ts">
  import { SidebarHeader } from '#shell/components/ui/sidebar';
</script>

<template>
  <SidebarHeader class="border-b border-sidebar-border px-4 py-3">
    <NuxtLink
      to="/"
      class="flex items-center gap-2 text-sm font-semibold tracking-tight"
    >
      <Icon name="lucide:map" class="size-5" />
      <span>mapcn-vue</span>
    </NuxtLink>
  </SidebarHeader>
</template>

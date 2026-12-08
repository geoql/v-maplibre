<script setup lang="ts">
  import type { AppSidebarCategoryProps } from '~/types/components';
  import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
  } from '#shell/components/ui/sidebar';

  defineProps<AppSidebarCategoryProps>();

  const route = useRoute();
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel class="uppercase tracking-widest">
      {{ category.title }}
    </SidebarGroupLabel>
    <SidebarMenu>
      <SidebarMenuItem v-for="example in category.examples" :key="example.href">
        <SidebarMenuButton
          as-child
          :is-active="route.path === example.href"
          size="sm"
        >
          <NuxtLink :to="example.href">
            <Icon :name="example.icon" class="size-4" />
            <span>{{ example.title }}</span>
          </NuxtLink>
        </SidebarMenuButton>
        <SidebarMenuBadge v-if="example.badge">
          {{ example.badge }}
        </SidebarMenuBadge>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>
</template>

<script setup lang="ts">
  import type { AppSidebarProps } from '~/types/components';
  import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
  } from '#shell/components/ui/sidebar';

  defineProps<AppSidebarProps>();

  const route = useRoute();
  const { setOpenMobile } = useSidebar();
  const colorMode = useColorMode();

  watch(
    () => route.path,
    () => setOpenMobile(false),
  );

  function toggleColorMode() {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark';
  }
</script>

<template>
  <Sidebar side="left" variant="sidebar" collapsible="offcanvas">
    <AppSidebarHeader />

    <SidebarContent class="hide-scrollbar">
      <nav aria-label="Example navigation">
        <!-- Home + Examples index links -->
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton as-child :is-active="route.path === '/'">
                <NuxtLink to="/">
                  <Icon name="lucide:home" class="size-4" />
                  <span>Home</span>
                </NuxtLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                as-child
                :is-active="route.path === '/examples'"
              >
                <NuxtLink to="/examples">
                  <Icon name="lucide:grid-2x2" class="size-4" />
                  <span>All Examples</span>
                </NuxtLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        <!-- Example categories -->
        <AppSidebarCategory
          v-for="category in categories"
          :key="category.id"
          :category="category"
        />
      </nav>
    </SidebarContent>

    <AppSidebarFooter @toggle-theme="toggleColorMode" />
  </Sidebar>
</template>

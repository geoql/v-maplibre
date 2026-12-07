<script setup lang="ts">
  import type {
    LayerSwitcherControlEmits,
    LayerSwitcherControlProps,
    MapStyle,
  } from '~/types/layer-switcher';
  import { onClickOutside } from '@vueuse/core';

  const props = defineProps<LayerSwitcherControlProps>();

  const emit = defineEmits<LayerSwitcherControlEmits>();

  const dropdownRef = ref<HTMLDivElement | null>(null);
  const isDropdownOpen = ref(false);
  const chevronClass = computed(() => ({
    'rotate-180': !isDropdownOpen.value,
  }));

  function toggleDropdown(): void {
    isDropdownOpen.value = !isDropdownOpen.value;
  }

  // A choice closes the dropdown.
  function handleSelect(style: MapStyle): void {
    emit('select', style);
    isDropdownOpen.value = false;
  }

  function getStyleItemClass(id: string): string {
    return props.currentStyleId === id
      ? 'bg-primary text-primary-foreground'
      : 'hover:bg-muted';
  }

  onClickOutside(dropdownRef, () => {
    isDropdownOpen.value = false;
  });
</script>

<template>
  <div ref="dropdownRef" class="absolute bottom-4 left-4 z-10">
    <button
      class="flex items-center gap-2 rounded-lg bg-background/95 px-3 py-2 text-sm shadow-lg backdrop-blur-sm transition-colors hover:bg-muted"
      @click="toggleDropdown"
    >
      <Icon :name="props.currentStyle.icon" class="size-4" />
      <span>{{ props.currentStyle.name }}</span>
      <Icon
        name="lucide:chevron-up"
        class="size-4 transition-transform"
        :class="chevronClass"
      />
    </button>

    <div
      v-show="isDropdownOpen"
      class="absolute bottom-full left-0 mb-2 w-48 rounded-lg bg-background/95 p-1 shadow-lg backdrop-blur-sm"
    >
      <button
        v-for="style in props.styles"
        :key="style.id"
        class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors"
        :class="getStyleItemClass(style.id)"
        @click="handleSelect(style)"
      >
        <Icon :name="style.icon" class="size-4" />
        <span>{{ style.name }}</span>
        <Icon
          v-if="props.currentStyleId === style.id"
          name="lucide:check"
          class="ml-auto size-4"
        />
      </button>
    </div>
  </div>
</template>

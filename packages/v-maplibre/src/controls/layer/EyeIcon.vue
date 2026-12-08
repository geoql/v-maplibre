<script setup lang="ts">
  defineProps<{ open: boolean }>();
</script>

<template>
  <svg
    v-if="open"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M8 3C4.6 3 1.9 5.5 1 8C1.9 10.5 4.6 13 8 13C11.4 13 14.1 10.5 15 8C14.1 5.5 11.4 3 8 3Z"
      stroke="currentColor"
      stroke-width="1.25"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle cx="8" cy="8" r="2.5" stroke="currentColor" stroke-width="1.25" />
  </svg>
  <svg
    v-else
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M2 2L14 14M6.5 6.5C5.9 7.1 5.5 7.9 5.5 8.8C5.5 10.4 6.9 11.5 8 11.5C8.9 11.5 9.7 11.1 10.3 10.5M8 3C4.6 3 1.9 5.5 1 8C1.5 9.2 2.2 10.3 3.1 11.2M12.9 11.2C13.8 10.3 14.5 9.2 15 8C14.1 5.5 11.4 3 8 3"
      stroke="currentColor"
      stroke-width="1.25"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

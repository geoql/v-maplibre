import { useMediaQuery } from '@vueuse/core';
import type { Ref } from 'vue';

/**
 * Open state for `MapPanel`: mobile starts closed, desktop follows
 * `defaultOpen`, and a `v-model:open` wins over both.
 */
export function useMapPanel(
  open: Ref<boolean | undefined>,
  defaultOpen: () => boolean,
) {
  const isMobile = useMediaQuery('(max-width: 767px)');

  // Mobile users see the map first (closed); desktop users see the side panel
  // immediately (open per `defaultOpen`). Recomputed when viewport crosses
  // the 768px breakpoint so a window resize doesn't strand the wrong layout.
  // SSR renders closed (isMobile defaults false → defaultOpen=true on desktop,
  // false on mobile via the watchEffect that runs post-hydration).
  const localOpen = ref(false);
  let userOverride = false;
  watchEffect(() => {
    if (userOverride) return;
    localOpen.value = isMobile.value ? false : defaultOpen();
  });
  const isOpen = computed({
    get: () => (open.value === undefined ? localOpen.value : open.value),
    set: (v: boolean) => {
      userOverride = true;
      if (open.value === undefined) localOpen.value = v;
      else open.value = v;
    },
  });

  function toggle() {
    isOpen.value = !isOpen.value;
  }

  return { isMobile, isOpen, toggle };
}

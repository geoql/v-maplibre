import {
  computed,
  onScopeDispose,
  readonly,
  ref,
  toValue,
  watchEffect,
  type Ref,
} from 'vue';
import type { UseMapPanelOptions, UseMapPanelReturn } from './types';

/** Minimum vertical drag, in px, that opens or closes the sheet. */
const DRAG_THRESHOLD = 40;

function useMediaFlag(query: string): Readonly<Ref<boolean>> {
  const matches = ref(false);
  if (typeof window === 'undefined' || !window.matchMedia) {
    return readonly(matches);
  }
  const list = window.matchMedia(query);
  matches.value = list.matches;
  const onChange = (event: { matches: boolean }) => {
    matches.value = event.matches;
  };
  list.addEventListener('change', onChange);
  onScopeDispose(() => list.removeEventListener('change', onChange));
  return readonly(matches);
}

/**
 * State for a map side panel that turns into a bottom sheet on phones.
 * `VMapPanel` uses it; use it directly to build a panel with your own markup.
 */
export function useMapPanel(
  options: UseMapPanelOptions = {},
): UseMapPanelReturn {
  const breakpoint = options.breakpoint ?? 768;
  const isMobile = useMediaFlag(`(max-width: ${breakpoint - 1}px)`);
  const prefersReducedMotion = useMediaFlag('(prefers-reduced-motion: reduce)');
  const controlled = options.open;

  // Until the user opens or closes the panel, the layout decides: wide
  // screens follow `defaultOpen`, phones start closed so the map shows first.
  const localOpen = ref(false);
  let userChoice = false;
  watchEffect(() => {
    if (userChoice) return;
    localOpen.value = isMobile.value
      ? false
      : toValue(options.defaultOpen ?? true);
  });

  const isOpen = computed<boolean>({
    get: () =>
      controlled && controlled.value !== undefined
        ? controlled.value
        : localOpen.value,
    set: (value) => {
      userChoice = true;
      localOpen.value = value;
      if (controlled) controlled.value = value;
    },
  });

  const state = computed(() => {
    if (isOpen.value) return 'open' as const;
    if (isMobile.value && toValue(options.peek ?? false))
      return 'peek' as const;
    return 'closed' as const;
  });

  const open = () => {
    isOpen.value = true;
  };
  const close = () => {
    isOpen.value = false;
  };
  const toggle = () => {
    isOpen.value = !isOpen.value;
  };

  let dragStartY: number | null = null;
  let ignoreClick = false;
  const handleListeners = {
    onPointerdown: (event: PointerEvent) => {
      dragStartY = event.clientY;
      ignoreClick = false;
    },
    onPointerup: (event: PointerEvent) => {
      if (dragStartY === null) return;
      const dy = event.clientY - dragStartY;
      dragStartY = null;
      if (dy <= -DRAG_THRESHOLD) {
        open();
        ignoreClick = true;
      } else if (dy >= DRAG_THRESHOLD) {
        close();
        ignoreClick = true;
      }
    },
    onClick: () => {
      if (ignoreClick) {
        ignoreClick = false;
        return;
      }
      toggle();
    },
  };

  return {
    isMobile,
    isOpen,
    state,
    prefersReducedMotion,
    open,
    close,
    toggle,
    handleListeners,
  };
}

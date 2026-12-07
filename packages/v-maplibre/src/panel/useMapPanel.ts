import {
  computed,
  getCurrentInstance,
  onMounted,
  readonly,
  ref,
  toValue,
  watchEffect,
  type Ref,
} from 'vue';
import type { UseMapPanelOptions, UseMapPanelReturn } from './types';

/** Minimum vertical drag, in px, that opens or closes the sheet. */
const DRAG_THRESHOLD = 40;

/**
 * `true` while Vue hydrates server-rendered HTML for the calling component.
 * A component that hydrates already has its server element at setup; a
 * component that mounts on the client does not.
 */
function isHydrating(): boolean {
  const instance = getCurrentInstance();
  return Boolean(instance && !instance.isMounted && instance.vnode.el);
}

function useMediaFlag(query: () => string): Readonly<Ref<boolean>> {
  const matches = ref(false);
  if (typeof window === 'undefined' || !window.matchMedia) {
    return readonly(matches);
  }

  // The server renders with `false` (it has no viewport). While the client
  // hydrates that HTML its first render must be the same, so the real value
  // is read after mount. A client-only mount reads it at once.
  const ready = ref(!isHydrating());
  if (!ready.value) {
    onMounted(() => {
      ready.value = true;
    });
  }

  watchEffect((onCleanup) => {
    if (!ready.value) return;
    const list = window.matchMedia(query());
    matches.value = list.matches;
    const onChange = (event: { matches: boolean }) => {
      matches.value = event.matches;
    };
    list.addEventListener('change', onChange);
    onCleanup(() => list.removeEventListener('change', onChange));
  });

  return readonly(matches);
}

/**
 * State for a map side panel that turns into a bottom sheet on phones.
 * `VMapPanel` uses it; use it directly to build a panel with your own markup.
 */
export function useMapPanel(
  options: UseMapPanelOptions = {},
): UseMapPanelReturn {
  const isMobile = useMediaFlag(
    () => `(max-width: ${toValue(options.breakpoint ?? 768) - 1}px)`,
  );
  const prefersReducedMotion = useMediaFlag(
    () => '(prefers-reduced-motion: reduce)',
  );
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
      // Keep the pointer on the handle. A touch does this by itself; a mouse
      // that leaves the handle would end its drag on another element.
      if (event.currentTarget instanceof Element) {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // A scripted event has no active pointer to capture.
        }
      }
    },
    onPointerup: (event: PointerEvent) => {
      if (dragStartY === null) return;
      const dy = event.clientY - dragStartY;
      dragStartY = null;
      if (Math.abs(dy) < DRAG_THRESHOLD) return;
      if (dy < 0) open();
      else close();
      // The click that ends this drag must not toggle again. A touch drag
      // sends no click, so the flag also expires by itself: a later key
      // press on the handle (a click with no pointer) must still work.
      ignoreClick = true;
      setTimeout(() => {
        ignoreClick = false;
      }, 0);
    },
    onPointercancel: () => {
      dragStartY = null;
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

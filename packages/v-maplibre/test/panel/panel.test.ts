import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import VMapPanel from '../../src/panel/VMapPanel.vue';
import { useMapPanel } from '../../src/panel/useMapPanel';
import type { UseMapPanelReturn } from '../../src/panel/types';
import '../setup';

// A controllable matchMedia: `width` decides `(max-width: Npx)`, `reduce`
// decides `(prefers-reduced-motion: reduce)`. Listeners fire on `resize()`.
function installMatchMedia(initialWidth: number, reduce = false) {
  let width = initialWidth;
  const lists: Array<{
    query: string;
    matches: boolean;
    listeners: Set<(e: { matches: boolean }) => void>;
  }> = [];
  const evaluate = (query: string): boolean => {
    const max = /max-width:\s*(\d+)px/.exec(query);
    if (max) return width <= Number(max[1]);
    if (query.includes('prefers-reduced-motion')) return reduce;
    return false;
  };
  window.matchMedia = vi.fn((query: string) => {
    const entry = {
      query,
      matches: evaluate(query),
      listeners: new Set<(e: { matches: boolean }) => void>(),
    };
    lists.push(entry);
    return {
      get matches() {
        return entry.matches;
      },
      media: query,
      addEventListener: (_: string, cb: (e: { matches: boolean }) => void) =>
        entry.listeners.add(cb),
      removeEventListener: (_: string, cb: (e: { matches: boolean }) => void) =>
        entry.listeners.delete(cb),
    } as unknown as MediaQueryList;
  });
  return {
    resize(next: number) {
      width = next;
      for (const entry of lists) {
        const matches = evaluate(entry.query);
        if (matches !== entry.matches) {
          entry.matches = matches;
          for (const cb of entry.listeners) cb({ matches });
        }
      }
    },
  };
}

function mountComposable(
  options: Parameters<typeof useMapPanel>[0] = {},
): UseMapPanelReturn {
  let api: UseMapPanelReturn | undefined;
  mount(
    defineComponent({
      setup() {
        api = useMapPanel(options);
        return () => h('div');
      },
    }),
  );
  if (!api) throw new Error('composable did not run');
  return api;
}

const originalMatchMedia = window.matchMedia;

describe('useMapPanel', () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('starts open on a desktop width', () => {
    installMatchMedia(1440);
    const panel = mountComposable();
    expect(panel.isMobile.value).toBe(false);
    expect(panel.state.value).toBe('open');
  });

  it('honours defaultOpen=false on desktop', () => {
    installMatchMedia(1440);
    const panel = mountComposable({ defaultOpen: false });
    expect(panel.state.value).toBe('closed');
  });

  it('starts closed on a phone width', () => {
    installMatchMedia(393);
    const panel = mountComposable();
    expect(panel.isMobile.value).toBe(true);
    expect(panel.state.value).toBe('closed');
  });

  it('starts in the peek state on a phone when peek is on', () => {
    installMatchMedia(393);
    const panel = mountComposable({ peek: true });
    expect(panel.state.value).toBe('peek');
    panel.open();
    expect(panel.state.value).toBe('open');
    panel.close();
    expect(panel.state.value).toBe('peek');
  });

  it('ignores peek on desktop', () => {
    installMatchMedia(1440);
    const panel = mountComposable({ peek: true, defaultOpen: false });
    expect(panel.state.value).toBe('closed');
  });

  it('uses 768px as the default breakpoint', () => {
    installMatchMedia(767);
    expect(mountComposable().isMobile.value).toBe(true);
    installMatchMedia(768);
    expect(mountComposable().isMobile.value).toBe(false);
  });

  it('accepts a custom breakpoint', () => {
    installMatchMedia(900);
    expect(mountComposable({ breakpoint: 1024 }).isMobile.value).toBe(true);
  });

  it('follows the viewport until the user toggles', async () => {
    const media = installMatchMedia(1440);
    const panel = mountComposable();
    expect(panel.state.value).toBe('open');
    media.resize(393);
    await nextTick();
    expect(panel.state.value).toBe('closed');
    panel.open();
    media.resize(1440);
    await nextTick();
    media.resize(393);
    await nextTick();
    expect(panel.state.value).toBe('open');
  });

  it('writes to a controlled open ref', () => {
    installMatchMedia(1440);
    const open = ref<boolean | undefined>(false);
    const panel = mountComposable({ open });
    expect(panel.state.value).toBe('closed');
    panel.toggle();
    expect(open.value).toBe(true);
    expect(panel.state.value).toBe('open');
    open.value = false;
    expect(panel.isOpen.value).toBe(false);
  });

  it('reports prefers-reduced-motion', () => {
    installMatchMedia(1440, true);
    expect(mountComposable().prefersReducedMotion.value).toBe(true);
  });

  describe('drag handle', () => {
    const pointer = (clientY: number) => ({ clientY }) as PointerEvent;

    it('opens on an upward drag of 40px or more', () => {
      installMatchMedia(393);
      const panel = mountComposable({ peek: true });
      panel.handleListeners.onPointerdown(pointer(800));
      panel.handleListeners.onPointerup(pointer(740));
      expect(panel.state.value).toBe('open');
    });

    it('closes on a downward drag and ignores the click that follows', () => {
      installMatchMedia(393);
      const panel = mountComposable({ peek: true });
      panel.open();
      panel.handleListeners.onPointerdown(pointer(300));
      panel.handleListeners.onPointerup(pointer(400));
      panel.handleListeners.onClick();
      expect(panel.state.value).toBe('peek');
    });

    it('toggles on a plain click', () => {
      installMatchMedia(393);
      const panel = mountComposable({ peek: true });
      panel.handleListeners.onPointerdown(pointer(800));
      panel.handleListeners.onPointerup(pointer(802));
      panel.handleListeners.onClick();
      expect(panel.state.value).toBe('open');
    });
  });
});

describe('VMapPanel', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('renders a side panel with title and content on desktop', () => {
    installMatchMedia(1440);
    const wrapper = mount(VMapPanel, {
      props: { title: 'Layers' },
      slots: { default: '<p class="content">Body</p>' },
    });
    const panel = wrapper.find('.v-map-panel');
    expect(panel.classes()).toContain('is-side');
    expect(wrapper.find('.v-map-panel-title').text()).toBe('Layers');
    expect(wrapper.find('.content').text()).toBe('Body');
    expect(wrapper.find('.v-map-panel-toggle').exists()).toBe(false);
  });

  it('places the side panel on the right when side is right', () => {
    installMatchMedia(1440);
    const wrapper = mount(VMapPanel, { props: { side: 'right' } });
    expect(wrapper.find('.v-map-panel').classes()).toContain('is-right');
  });

  it('shows only an open button on a phone', async () => {
    installMatchMedia(393);
    const wrapper = mount(VMapPanel, {
      props: { title: 'Layers', openLabel: 'Open layers' },
      slots: { default: '<p class="content">Body</p>' },
    });
    const toggle = wrapper.find('.v-map-panel-toggle');
    expect(toggle.attributes('aria-expanded')).toBe('false');
    expect(toggle.text()).toContain('Open layers');
    expect(wrapper.find('.content').exists()).toBe(false);

    await toggle.trigger('click');
    const sheet = wrapper.find('.v-map-panel');
    expect(sheet.classes()).toContain('is-sheet');
    expect(sheet.attributes('id')).toBe(toggle.attributes('aria-controls'));
    expect(wrapper.find('.content').exists()).toBe(true);
    expect(wrapper.find('.v-map-panel-backdrop').exists()).toBe(true);
  });

  it('renders a one-row peek bar with the peek slot', async () => {
    installMatchMedia(393);
    const wrapper = mount(VMapPanel, {
      props: { title: 'Forecast', peek: true },
      slots: {
        default: '<p class="content">Body</p>',
        peek: '<span class="peek-line">Temperature · Day 2</span>',
      },
    });
    const bar = wrapper.find('.v-map-panel-peek');
    expect(bar.exists()).toBe(true);
    expect(bar.attributes('aria-expanded')).toBe('false');
    expect(bar.text()).toContain('Forecast');
    expect(wrapper.find('.peek-line').text()).toBe('Temperature · Day 2');
    expect(wrapper.find('.content').exists()).toBe(false);
    expect(wrapper.find('.v-map-panel-toggle').exists()).toBe(false);

    await bar.trigger('click');
    expect(wrapper.find('.content').exists()).toBe(true);
  });

  it('closes the sheet on Escape and on the backdrop', async () => {
    installMatchMedia(393);
    const wrapper = mount(VMapPanel, {
      props: { peek: true },
      slots: { default: '<p class="content">Body</p>' },
    });
    await wrapper.find('.v-map-panel-peek').trigger('click');
    await wrapper.find('.v-map-panel').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('.content').exists()).toBe(false);

    await wrapper.find('.v-map-panel-peek').trigger('click');
    await wrapper.find('.v-map-panel-backdrop').trigger('click');
    expect(wrapper.find('.content').exists()).toBe(false);
  });

  it('emits update:open for v-model', async () => {
    installMatchMedia(393);
    const wrapper = mount(VMapPanel, { props: { open: false } });
    await wrapper.find('.v-map-panel-toggle').trigger('click');
    expect(wrapper.emitted('update:open')?.[0]).toEqual([true]);
  });
});

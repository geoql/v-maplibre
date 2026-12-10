import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import VMapPanel from '../../src/panel/VMapPanel.vue';
import { useMapPanel } from '../../src/panel/use-map-panel';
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

  it('follows a breakpoint that changes', async () => {
    installMatchMedia(900);
    const breakpoint = ref(768);
    const panel = mountComposable({ breakpoint });
    expect(panel.isMobile.value).toBe(false);
    breakpoint.value = 1024;
    await nextTick();
    expect(panel.isMobile.value).toBe(true);
  });

  it('stops following the viewport after unmount', async () => {
    const media = installMatchMedia(1440);
    let panel: UseMapPanelReturn | undefined;
    const wrapper = mount(
      defineComponent({
        setup() {
          panel = useMapPanel();
          return () => h('div');
        },
      }),
    );
    wrapper.unmount();
    media.resize(393);
    await nextTick();
    expect(panel?.isMobile.value).toBe(false);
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

    // A mouse that leaves the handle ends its drag on another element, so
    // the handle must keep the pointer.
    it('keeps the pointer on the handle while it drags', () => {
      installMatchMedia(393);
      const panel = mountComposable({ peek: true });
      const handle = document.createElement('button');
      const setPointerCapture = vi.fn();
      handle.setPointerCapture = setPointerCapture;
      panel.handleListeners.onPointerdown({
        clientY: 800,
        pointerId: 7,
        currentTarget: handle,
      } as unknown as PointerEvent);
      expect(setPointerCapture).toHaveBeenCalledWith(7);
    });

    it('forgets a drag that the browser cancels', () => {
      installMatchMedia(393);
      const panel = mountComposable({ peek: true });
      panel.handleListeners.onPointerdown(pointer(800));
      panel.handleListeners.onPointercancel();
      panel.handleListeners.onPointerup(pointer(700));
      expect(panel.state.value).toBe('peek');
    });

    // A touch drag sends no click. A key press on the handle later is a
    // click with no pointer, and it must still toggle.
    it('toggles on a key press after a touch drag', () => {
      vi.useFakeTimers();
      installMatchMedia(393);
      const panel = mountComposable({ peek: true });
      panel.handleListeners.onPointerdown(pointer(800));
      panel.handleListeners.onPointerup(pointer(740));
      expect(panel.state.value).toBe('open');
      vi.runAllTimers();
      panel.handleListeners.onClick();
      expect(panel.state.value).toBe('peek');
      vi.useRealTimers();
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
    // It stays open on a wide screen, so it has no close button.
    expect(wrapper.find('.v-map-panel-close').exists()).toBe(false);
  });

  it('can be opened and closed again on desktop when it starts closed', async () => {
    installMatchMedia(1440);
    const wrapper = mount(VMapPanel, {
      props: { title: 'Layers', defaultOpen: false },
      slots: { default: '<p class="content">Body</p>' },
      attachTo: document.body,
    });
    expect(wrapper.find('.content').exists()).toBe(false);

    await wrapper.find('.v-map-panel-toggle').trigger('click');
    await nextTick();
    expect(wrapper.find('.content').exists()).toBe(true);
    expect(document.activeElement).toBe(wrapper.find('.v-map-panel').element);

    await wrapper.find('.v-map-panel-close').trigger('click');
    await nextTick();
    expect(wrapper.find('.content').exists()).toBe(false);
    expect(document.activeElement).toBe(
      wrapper.find('.v-map-panel-toggle').element,
    );
    wrapper.unmount();
  });

  it('gets a close button on desktop when v-model:open controls it', () => {
    installMatchMedia(1440);
    const wrapper = mount(VMapPanel, { props: { open: true } });
    expect(wrapper.find('.v-map-panel-close').exists()).toBe(true);
  });

  it('keeps focus where it is when the layout changes', async () => {
    const media = installMatchMedia(1440);
    const input = document.createElement('input');
    document.body.append(input);
    const wrapper = mount(VMapPanel, {
      props: { title: 'Layers' },
      attachTo: document.body,
    });
    input.focus();
    media.resize(393);
    await nextTick();
    await nextTick();
    expect(wrapper.find('.v-map-panel-toggle').exists()).toBe(true);
    expect(document.activeElement).toBe(input);
    wrapper.unmount();
  });

  // The server has no viewport: it renders the wide layout. A phone must
  // hydrate that HTML as it is, then switch to the phone layout.
  it('hydrates server HTML on a phone with no mismatch', async () => {
    const Page = defineComponent({
      render: () =>
        h(VMapPanel, { title: 'Layers', peek: true }, () => h('p', 'Body')),
    });
    installMatchMedia(1440);
    const html = await renderToString(createSSRApp(Page));
    expect(html).toContain('is-side');

    installMatchMedia(393);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const container = document.createElement('div');
    container.innerHTML = html;
    document.body.append(container);
    const app = createSSRApp(Page);
    app.mount(container);
    const mismatches = [...warn.mock.calls, ...error.mock.calls].filter(
      (call) => /hydrat/i.test(String(call[0])),
    );
    warn.mockRestore();
    error.mockRestore();
    expect(mismatches).toEqual([]);

    // After mount the real viewport is read. The side panel leaves through
    // its transition, so wait for it.
    await vi.waitFor(() => {
      expect(container.querySelector('.v-map-panel-peek')).not.toBeNull();
      expect(container.querySelector('.v-map-panel')).toBeNull();
    });
    app.unmount();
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
    // The sheet is under the map, so nothing dims the map.
    expect(wrapper.find('.v-map-panel-backdrop').exists()).toBe(false);
  });

  // On a phone the bar and the sheet are in the page flow, under the map.
  // The stylesheet lays out the parent from this class.
  it('marks its root for the sheet layout on a phone only', async () => {
    const media = installMatchMedia(1440);
    const wrapper = mount(VMapPanel, { props: { title: 'Layers' } });
    const root = wrapper.find('.v-map-panel-root');
    expect(root.classes()).not.toContain('is-sheet-layout');

    media.resize(393);
    await nextTick();
    expect(root.classes()).toContain('is-sheet-layout');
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

  it('closes the sheet on Escape and with the close button', async () => {
    installMatchMedia(393);
    const wrapper = mount(VMapPanel, {
      props: { peek: true },
      slots: { default: '<p class="content">Body</p>' },
    });
    await wrapper.find('.v-map-panel-peek').trigger('click');
    await wrapper.find('.v-map-panel').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('.content').exists()).toBe(false);

    await wrapper.find('.v-map-panel-peek').trigger('click');
    await wrapper.find('.v-map-panel-close').trigger('click');
    expect(wrapper.find('.content').exists()).toBe(false);
  });

  it('emits update:open for v-model', async () => {
    installMatchMedia(393);
    const wrapper = mount(VMapPanel, { props: { open: false } });
    await wrapper.find('.v-map-panel-toggle').trigger('click');
    expect(wrapper.emitted('update:open')?.[0]).toEqual([true]);
  });
});

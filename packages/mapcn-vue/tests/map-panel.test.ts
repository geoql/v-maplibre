import { describe, it, expect, afterEach, vi } from 'vite-plus/test';
import { mount } from '@vue/test-utils';
import MapPanel from '../registry/new-york/map-panel/MapPanel.vue';

// `(max-width: Npx)` matches when the fake viewport is at most N px wide.
function setViewportWidth(width: number) {
  window.matchMedia = vi.fn((query: string) => {
    const max = /max-width:\s*(\d+)px/.exec(query);
    return {
      matches: max ? width <= Number(max[1]) : false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    } as unknown as MediaQueryList;
  });
}

const originalMatchMedia = window.matchMedia;

describe('registry MapPanel', () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('shows the side panel with its content on a 1440px screen', () => {
    setViewportWidth(1440);
    const wrapper = mount(MapPanel, {
      props: { title: 'Layers' },
      slots: { default: '<p class="content">Body</p>' },
    });
    expect(wrapper.find('section').classes()).toContain('w-72');
    expect(wrapper.find('h3').text()).toBe('Layers');
    expect(wrapper.find('.content').exists()).toBe(true);
    // It stays open on a wide screen, so it has no close button.
    expect(wrapper.find('section button').exists()).toBe(false);
  });

  it('can be opened and closed again on a 1440px screen when it starts closed', async () => {
    setViewportWidth(1440);
    const wrapper = mount(MapPanel, {
      props: { title: 'Layers', defaultOpen: false, closeLabel: 'Close it' },
      slots: { default: '<p class="content">Body</p>' },
    });
    expect(wrapper.find('section').exists()).toBe(false);

    await wrapper.get('button[aria-expanded="false"]').trigger('click');
    expect(wrapper.find('.content').exists()).toBe(true);

    const close = wrapper.get('section button');
    expect(close.text()).toBe('Close it');
    await close.trigger('click');
    expect(wrapper.find('section').exists()).toBe(false);
    expect(wrapper.find('button[aria-expanded="false"]').exists()).toBe(true);
  });

  it('starts as a one-row peek bar on a 393px phone and opens on tap', async () => {
    setViewportWidth(393);
    const wrapper = mount(MapPanel, {
      props: { title: 'Forecast', peek: true },
      slots: {
        default: '<p class="content">Body</p>',
        peek: '<span class="peek-line">Day 2</span>',
      },
    });
    expect(wrapper.find('section').exists()).toBe(false);
    const bar = wrapper.get('button[aria-expanded="false"]');
    expect(bar.text()).toContain('Forecast');
    expect(bar.text()).toContain('Day 2');

    await bar.trigger('click');
    expect(wrapper.find('.content').exists()).toBe(true);
    expect(wrapper.get('section').attributes('id')).toBe(
      bar.attributes('aria-controls'),
    );
  });

  // AGENTS.md: a bottom sheet is a flex sibling below the map, not an
  // overlay. The stylesheet lays out the parent from `data-map-panel-flow`.
  it('puts the peek bar and the sheet in the page flow on a 393px phone', async () => {
    setViewportWidth(393);
    const wrapper = mount(MapPanel, {
      props: { title: 'Layers', peek: true },
      slots: { default: '<p class="content">Body</p>' },
    });
    const bar = wrapper.get('button[aria-expanded="false"]');
    expect(bar.attributes('data-map-panel-flow')).toBe('');
    expect(bar.classes()).not.toContain('absolute');

    await bar.trigger('click');
    const sheet = wrapper.get('section');
    expect(sheet.attributes('data-map-panel-flow')).toBe('');
    expect(sheet.classes()).not.toContain('absolute');
    // Nothing dims the map: the sheet is under it.
    expect(wrapper.find('[aria-hidden="true"].absolute').exists()).toBe(false);
  });

  it('keeps the side panel out of the page flow on a 1440px screen', () => {
    setViewportWidth(1440);
    const wrapper = mount(MapPanel, { props: { title: 'Layers' } });
    const panel = wrapper.get('section');
    expect(panel.attributes('data-map-panel-flow')).toBeUndefined();
    expect(panel.classes()).toContain('absolute');
  });

  it('closes on Escape back to the peek bar', async () => {
    setViewportWidth(393);
    const wrapper = mount(MapPanel, {
      props: { peek: true },
      slots: { default: '<p class="content">Body</p>' },
    });
    await wrapper.get('button[aria-expanded="false"]').trigger('click');
    await wrapper.get('section').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('.content').exists()).toBe(false);
    expect(wrapper.find('button[aria-expanded="false"]').exists()).toBe(true);
  });
});

import { describe, it, expect, beforeEach } from 'vite-plus/test';
import { flushPromises, mount } from '@vue/test-utils';
import { isReactive } from 'vue';
import VMarker from '../../src/markers/VMarker.vue';
import VMap from '../../src/map/VMap.vue';
import { defaultMapOptions } from '../setup';

describe('VMarker', () => {
  beforeEach(() => {
    const container = document.createElement('div');
    container.id = 'map';
    document.body.appendChild(container);
  });

  // A deep ref gives a Vue proxy of the marker. MapLibre would then run on
  // the proxy, and a consumer of `added` would get the proxy too.
  it('emits the marker itself, not a Vue proxy of it', async () => {
    const wrapper = mount(VMap, {
      props: { options: defaultMapOptions },
      slots: {
        default: {
          template: '<VMarker :coordinates="[0, 0]" />',
          components: { VMarker },
        },
      },
    });
    await flushPromises();

    const added = wrapper.findComponent(VMarker).emitted('added');
    expect(added).toHaveLength(1);
    const [payload] = added![0] as [{ marker: object }];
    expect(isReactive(payload.marker)).toBe(false);
  });

  it('renders correctly within VMap', () => {
    const wrapper = mount(VMap, {
      props: {
        options: defaultMapOptions,
      },
      slots: {
        default: `<VMarker :coordinates="[0, 0]" />`,
      },
      global: {
        components: {
          VMarker,
        },
      },
    });

    expect(wrapper.exists()).toBe(true);
  });

  it('accepts lngLat as object', () => {
    const wrapper = mount(VMap, {
      props: {
        options: defaultMapOptions,
      },
      slots: {
        default: {
          template: '<VMarker :coordinates="{ lng: 10, lat: 20 }" />',
          components: { VMarker },
        },
      },
    });

    expect(wrapper.exists()).toBe(true);
  });

  it('accepts lngLat as array', () => {
    const wrapper = mount(VMap, {
      props: {
        options: defaultMapOptions,
      },
      slots: {
        default: {
          template: '<VMarker :coordinates="[10, 20]" />',
          components: { VMarker },
        },
      },
    });

    expect(wrapper.exists()).toBe(true);
  });

  it('accepts draggable prop', () => {
    const wrapper = mount(VMap, {
      props: {
        options: defaultMapOptions,
      },
      slots: {
        default: {
          template: '<VMarker :coordinates="[0, 0]" draggable />',
          components: { VMarker },
        },
      },
    });

    expect(wrapper.exists()).toBe(true);
  });

  it('accepts options prop', () => {
    const wrapper = mount(VMap, {
      props: {
        options: defaultMapOptions,
      },
      slots: {
        default: {
          template:
            '<VMarker :coordinates="[0, 0]" :options="{ color: \'#FF0000\' }" />',
          components: { VMarker },
        },
      },
    });

    expect(wrapper.exists()).toBe(true);
  });

  it('accepts custom slot content', () => {
    // This test verifies that VMarker can accept slot content
    // The actual rendering is handled by MapLibre GL
    const wrapper = mount(VMap, {
      props: {
        options: defaultMapOptions,
      },
      slots: {
        default: {
          template: `
            <VMarker :coordinates="[0, 0]">
              <div class="custom-marker">Custom</div>
            </VMarker>
          `,
          components: { VMarker },
        },
      },
    });

    // Verify the component renders without errors
    expect(wrapper.exists()).toBe(true);
  });
});

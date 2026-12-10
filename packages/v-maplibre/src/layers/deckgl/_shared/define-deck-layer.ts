import {
  defineAsyncComponent,
  defineComponent,
  h,
  inject,
  onBeforeUnmount,
  type Component,
} from 'vue';
import { DeckLayerOrderKey } from './deck-overlay-context';

/** The layer id of a layer component: its `id` prop, or the id of its `layer` prop. */
function layerIdOf(attrs: Record<string, unknown>): string | null {
  if (typeof attrs.id === 'string') return attrs.id;
  const layer = attrs.layer;
  if (typeof layer === 'object' && layer !== null && 'id' in layer) {
    return typeof layer.id === 'string' ? layer.id : null;
  }
  return null;
}

/**
 * A deck.gl layer component that loads its chunk on first use.
 *
 * The component reserves the draw-order slot of its layer when it renders.
 * Chunks arrive in any order; the layers still draw in the order of the
 * template.
 *
 * @param loader - Imports the layer component.
 */
export function defineDeckLayer(loader: () => Promise<Component>): Component {
  const layerComponent = defineAsyncComponent(loader);

  return defineComponent({
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const order = inject(DeckLayerOrderKey, null);
      const layerId = layerIdOf(attrs);
      if (order && layerId !== null) {
        order.reserve(layerId);
        onBeforeUnmount(() => order.release(layerId));
      }
      return () => h(layerComponent, attrs, slots);
    },
  });
}

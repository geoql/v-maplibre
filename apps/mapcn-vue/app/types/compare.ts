export type Orientation = 'vertical' | 'horizontal';

export type Theme = 'light' | 'dark' | 'system';

/** Props of `examples/compare/Demo.client.vue`. */
export interface CompareDemoProps {
  orientation: Orientation;
}

export interface MapStyle {
  id: string;
  name: string;
  url: string;
  icon: string;
  preview?: string;
}

/** Props of `examples/layer-switcher/SwitcherControl.vue`. */
export interface LayerSwitcherControlProps {
  styles: MapStyle[];
  currentStyleId: string;
  currentStyle: MapStyle;
}

/** Events of `examples/layer-switcher/SwitcherControl.vue`. */
export interface LayerSwitcherControlEmits {
  select: [style: MapStyle];
}

/** Props of `examples/layer-switcher/QuickSelect.vue`. */
export interface LayerSwitcherQuickSelectProps {
  styles: MapStyle[];
  currentStyleId: string;
}

/** Events of `examples/layer-switcher/QuickSelect.vue`. */
export interface LayerSwitcherQuickSelectEmits {
  select: [style: MapStyle];
}

import { defineComponent, h } from 'vue';

// The panel state is plain Vue (no map, no WebGL), so the real composable is
// used: the registry MapPanel test then checks real open/peek behaviour.
export { useMapPanel } from '../../v-maplibre/src/panel/use-map-panel';

// Stand-in for `@geoql/v-maplibre` in tests (aliased in vite.config.ts), so the
// registry components can be mounted without a WebGL map or a built library.
// VMap records the props the registry passes down.
export const VMap = defineComponent({
  name: 'VMap',
  props: {
    options: { type: Object, required: true },
    supportPmtiles: { type: Boolean, default: false },
    projection: { type: String, default: 'mercator' },
    mercatorAboveZoom: { type: Number, default: undefined },
    basemapLabels: { type: Boolean, default: true },
  },
  setup(_, { slots }) {
    return () => h('div', slots.default?.());
  },
});

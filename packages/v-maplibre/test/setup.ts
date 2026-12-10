import { vi, afterEach } from 'vite-plus/test';
import { enableAutoUnmount } from '@vue/test-utils';
import type { StyleSpecification, MapOptions } from 'maplibre-gl';

enableAutoUnmount(afterEach);

afterEach(async () => {
  await vi.dynamicImportSettled();
});

type LngLatLike = [number, number] | { lng: number; lat: number };
type EventCallback = (...args: unknown[]) => void;

interface MockMapOptions extends Partial<MapOptions> {
  container: HTMLElement | string;
  style?: string | StyleSpecification;
  center?: [number, number];
  zoom?: number;
}

// Mock MapLibre GL
class MockMap {
  /** The most recently constructed map, for tests that drive VMap props. */
  static lastInstance: MockMap | null = null;

  readonly options: MockMapOptions;
  readonly setGlobalStateProperty = vi.fn();
  readonly dragRotate = { enable: vi.fn(), disable: vi.fn() };
  private readonly _canvas = document.createElement('canvas');

  private _container: HTMLElement | string;
  private _style: string | StyleSpecification | undefined;
  private _center: [number, number];
  private _zoom: number;
  private _listeners: Map<string, Set<EventCallback>> = new Map();

  constructor(options: MockMapOptions) {
    MockMap.lastInstance = this;
    this.options = options;
    this._container = options.container;
    this._style = options.style;
    this._center = options.center || [0, 0];
    this._zoom = options.zoom || 0;
  }

  getContainer(): HTMLElement {
    return typeof this._container === 'string'
      ? document.getElementById(this._container)!
      : this._container;
  }

  getCenterElevation(): number {
    return 0;
  }

  on(event: string, callback: EventCallback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event)!.add(callback);
    return this;
  }

  off(event: string, callback: EventCallback) {
    if (this._listeners.has(event)) {
      this._listeners.get(event)!.delete(callback);
    }
    return this;
  }

  /** Runs the listeners of an event, as MapLibre does when it fires it. */
  fire(event: string) {
    for (const callback of [...(this._listeners.get(event) ?? [])]) callback();
    return this;
  }

  /** The layers set with `_setLayer`, in the shape of `map.getStyle()`. */
  getStyle() {
    return {
      layers: [...this._layers].map(([id, layer]) => ({ id, ...layer })),
    };
  }

  addControl(_control: unknown, _position?: string) {
    return this;
  }

  removeControl(_control: unknown) {
    return this;
  }

  addSource(_id: string, _source: unknown) {
    return this;
  }

  removeSource(_id: string) {
    return this;
  }

  addLayer(_layer: unknown, _beforeId?: string) {
    return this;
  }

  removeLayer(_id: string) {
    return this;
  }

  getSource(_id: string) {
    return {
      setData: vi.fn(),
    };
  }

  hasImage(_id: string) {
    return false;
  }

  loadImage(
    url: string,
    callback: (
      error: Error | null,
      image?: HTMLImageElement | ImageBitmap,
    ) => void,
  ) {
    callback(null, { width: 100, height: 100 } as unknown as HTMLImageElement);
  }

  addImage(_id: string, _image: unknown, _options?: unknown) {
    return this;
  }

  getCenter() {
    return { lng: this._center[0], lat: this._center[1] };
  }

  getZoom() {
    return this._zoom;
  }

  setCenter(center: [number, number] | { lng: number; lat: number }) {
    // MapLibre takes a LngLat, an array or an object. The library saves
    // `getCenter()` and puts it back, so the mock has to accept both forms.
    this._center = Array.isArray(center) ? center : [center.lng, center.lat];
    return this;
  }

  setZoom(zoom: number) {
    this._zoom = zoom;
    return this;
  }

  /** Moves the zoom the way an animation frame does, without a setter call. */
  _setZoomOnly(zoom: number) {
    this._zoom = zoom;
  }

  isStyleLoaded() {
    return true;
  }

  /** Set by a test to stand for a camera animation in flight (flyTo, easeTo). */
  moving = false;

  isMoving() {
    return this.moving;
  }

  loaded() {
    return true;
  }

  triggerRepaint() {
    return this;
  }

  private _layoutProperties: Map<string, Map<string, unknown>> = new Map();
  private _paintProperties: Map<string, Map<string, unknown>> = new Map();
  private _layers: Map<string, { type: string }> = new Map();

  setLayoutProperty(layerId: string, name: string, value: unknown) {
    if (!this._layoutProperties.has(layerId)) {
      this._layoutProperties.set(layerId, new Map());
    }
    this._layoutProperties.get(layerId)!.set(name, value);
    return this;
  }

  getLayoutProperty(layerId: string, name: string) {
    return this._layoutProperties.get(layerId)?.get(name);
  }

  setPaintProperty(layerId: string, name: string, value: unknown) {
    if (!this._paintProperties.has(layerId)) {
      this._paintProperties.set(layerId, new Map());
    }
    this._paintProperties.get(layerId)!.set(name, value);
    return this;
  }

  getPaintProperty(layerId: string, name: string) {
    return this._paintProperties.get(layerId)?.get(name);
  }

  _setLayer(id: string, layer: { type: string }) {
    this._layers.set(id, layer);
  }

  getLayer(id: string) {
    return this._layers.get(id) || null;
  }

  remove() {
    return this;
  }

  getCanvas() {
    return this._canvas;
  }

  // The style's projection may be a plain type or an expression
  // (`['interpolate', ['linear'], ['zoom'], …]`), as MapLibre's
  // `ProjectionSpecification` allows.
  private _projection: { type: string | unknown[] } = { type: 'mercator' };

  setProjection(projection: { type: string | unknown[] }) {
    this._projection = projection;
    return this;
  }

  getProjection() {
    return this._projection;
  }

  // Camera getters/setters the globe switch in useDeckOverlay reads back.
  private _pitch = 0;
  private _bearing = 0;

  getPitch() {
    return this._pitch;
  }

  setPitch(pitch: number) {
    this._pitch = pitch;
    return this;
  }

  getBearing() {
    return this._bearing;
  }

  setBearing(bearing: number) {
    this._bearing = bearing;
    return this;
  }
}

interface MockMarkerOptions {
  element?: HTMLElement;
  color?: string;
  draggable?: boolean;
}

class MockMarker {
  private _lngLat: LngLatLike | undefined;
  private _element: HTMLElement;
  private _listeners: Map<string, Set<EventCallback>> = new Map();

  constructor(options?: MockMarkerOptions) {
    this._element = options?.element || document.createElement('div');
  }

  setLngLat(lngLat: LngLatLike) {
    this._lngLat = lngLat;
    return this;
  }

  getLngLat() {
    return this._lngLat;
  }

  addTo(_map: MockMap) {
    return this;
  }

  remove() {
    return this;
  }

  setDraggable(_draggable: boolean) {
    return this;
  }

  on(event: string, callback: EventCallback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event)!.add(callback);
    return this;
  }

  off(event: string, callback: EventCallback) {
    if (this._listeners.has(event)) {
      this._listeners.get(event)!.delete(callback);
    }
    return this;
  }

  getElement() {
    return this._element;
  }
}

interface MockPopupOptions {
  closeButton?: boolean;
  closeOnClick?: boolean;
  maxWidth?: string;
  offset?: number | [number, number];
}

class MockPopup {
  private _lngLat: LngLatLike | undefined;
  private _options: MockPopupOptions;
  private _listeners: Map<string, Set<EventCallback>> = new Map();

  constructor(options?: MockPopupOptions) {
    this._options = options || {};
  }

  setLngLat(lngLat: LngLatLike) {
    this._lngLat = lngLat;
    return this;
  }

  setHTML(_html: string) {
    return this;
  }

  setDOMContent(_node: HTMLElement) {
    return this;
  }

  addTo(_map: MockMap) {
    return this;
  }

  remove() {
    return this;
  }

  on(event: string, callback: EventCallback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event)!.add(callback);
    return this;
  }

  off(event: string, callback: EventCallback) {
    if (this._listeners.has(event)) {
      this._listeners.get(event)!.delete(callback);
    }
    return this;
  }
}

class MockNavigationControl {
  onAdd(_map: MockMap): HTMLElement {
    return document.createElement('div');
  }

  onRemove() {}
}

class MockScaleControl {
  onAdd(_map: MockMap): HTMLElement {
    return document.createElement('div');
  }

  onRemove() {}
}

class MockGeolocateControl {
  onAdd(_map: MockMap): HTMLElement {
    return document.createElement('div');
  }

  onRemove() {}
}

class MockFullscreenControl {
  onAdd(_map: MockMap): HTMLElement {
    return document.createElement('div');
  }

  onRemove() {}
}

class MockAttributionControl {
  onAdd(_map: MockMap): HTMLElement {
    return document.createElement('div');
  }

  onRemove() {}
}

// Faithful-enough MercatorCoordinate for transform math in jsdom tests.
class MockMercatorCoordinate {
  x: number;
  y: number;
  z: number;

  constructor(x: number, y: number, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  static fromLngLat(lngLat: [number, number], altitude = 0) {
    const [lng, lat] = lngLat;
    const x = (180 + lng) / 360;
    const y =
      (180 -
        (180 / Math.PI) *
          Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))) /
      360;
    const z = altitude / (40075016.686 * Math.cos((lat * Math.PI) / 180));
    return new MockMercatorCoordinate(x, y, z);
  }

  meterInMercatorCoordinateUnits() {
    const lat =
      (2 *
        (Math.atan(Math.exp((0.5 - this.y) * 2 * Math.PI)) - Math.PI / 4) *
        180) /
      Math.PI;
    return 1 / (40075016.686 * Math.cos((lat * Math.PI) / 180));
  }
}

// Worker URL state — MapLibre v6 resolves its worker URL at runtime, and
// `VMap` points it at the worker of the app's own `maplibre-gl` (see
// `src/utils/maplibre-worker-url.ts`). Tests assert both the install and the
// "consumer override wins" branch.
const mockWorkerUrl = { value: '' };

// Mock maplibre-gl module (v6 is ESM-only with named exports; no default export)
vi.mock('maplibre-gl', () => ({
  Map: MockMap,
  Marker: MockMarker,
  Popup: MockPopup,
  NavigationControl: MockNavigationControl,
  ScaleControl: MockScaleControl,
  GeolocateControl: MockGeolocateControl,
  FullscreenControl: MockFullscreenControl,
  AttributionControl: MockAttributionControl,
  MercatorCoordinate: MockMercatorCoordinate,
  addProtocol: vi.fn(),
  getWorkerUrl: () => mockWorkerUrl.value,
  setWorkerUrl: (url: string) => {
    mockWorkerUrl.value = url;
  },
}));

// Mock pmtiles
vi.mock('pmtiles', () => ({
  Protocol: class {
    tile = vi.fn();
    add = vi.fn();
  },
  PMTiles: class {
    constructor(_url: string) {}
    getHeader = vi.fn().mockResolvedValue({});
  },
}));

// Mock deck.gl Layer base class
class MockLayer {
  id: string;
  props: Record<string, unknown>;

  constructor(props: Record<string, unknown>) {
    this.id = props.id as string;
    this.props = props;
  }
}

// Mock MapboxOverlay
class MockMapboxOverlay {
  // Counts how many times the overlay has been constructed. A core-only VMap
  // (no deck.gl layers) must NEVER construct one — construction only happens
  // after import('@deck.gl/mapbox') resolves, so a non-zero count for a
  // core-only map means the eager peer probe regressed (issue #124). Tests
  // reset this in beforeEach and assert on it.
  static constructionCount = 0;

  private _layers: MockLayer[] = [];
  private _map: { getCanvas(): HTMLCanvasElement } | null = null;
  // MapboxOverlay re-derives its view from the map's projection in this
  // private handler (it is bound to the map's `styledata` event). `VMap` calls
  // it through `resyncProjection()` after it switches the projection.
  _handleStyleChange = vi.fn();
  // Like MapboxOverlay: a non-interleaved overlay owns a separate canvas,
  // an interleaved one draws on the map's canvas.
  private readonly _canvas = document.createElement('canvas');
  private readonly _interleaved: boolean;

  constructor(props?: Record<string, unknown>) {
    MockMapboxOverlay.constructionCount++;
    this._interleaved = props?.interleaved === true;
  }

  finalize() {
    this._map = null;
  }

  pickObject(_opts: unknown) {
    return null;
  }

  setProps(props: { layers?: MockLayer[] }) {
    if (props.layers) {
      this._layers = props.layers;
    }
  }

  onAdd(map: { getCanvas(): HTMLCanvasElement }) {
    this._map = map;
    return document.createElement('div');
  }

  onRemove() {
    this._map = null;
  }

  getCanvas() {
    return this._interleaved ? (this._map?.getCanvas() ?? null) : this._canvas;
  }
}

// Create layer mock factory
const createLayerMock = (name: string) => {
  return class extends MockLayer {
    static layerName = name;
  };
};

// Mock @deck.gl/core
vi.mock('@deck.gl/core', () => ({
  Layer: MockLayer,
  CompositeLayer: MockLayer,
  COORDINATE_SYSTEM: {
    LNGLAT: 1,
    METER_OFFSETS: 2,
    LNGLAT_OFFSETS: 3,
    CARTESIAN: 0,
  },
  picking: {},
}));

// Mock @deck.gl/layers
vi.mock('@deck.gl/layers', () => ({
  ScatterplotLayer: createLayerMock('ScatterplotLayer'),
  ArcLayer: createLayerMock('ArcLayer'),
  LineLayer: createLayerMock('LineLayer'),
  PathLayer: createLayerMock('PathLayer'),
  PolygonLayer: createLayerMock('PolygonLayer'),
  SolidPolygonLayer: createLayerMock('SolidPolygonLayer'),
  GeoJsonLayer: createLayerMock('GeoJsonLayer'),
  IconLayer: createLayerMock('IconLayer'),
  TextLayer: createLayerMock('TextLayer'),
  ColumnLayer: createLayerMock('ColumnLayer'),
  BitmapLayer: createLayerMock('BitmapLayer'),
  GridCellLayer: createLayerMock('GridCellLayer'),
  PointCloudLayer: createLayerMock('PointCloudLayer'),
}));

// Mock @deck.gl/aggregation-layers
vi.mock('@deck.gl/aggregation-layers', () => ({
  HeatmapLayer: createLayerMock('HeatmapLayer'),
  HexagonLayer: createLayerMock('HexagonLayer'),
  GridLayer: createLayerMock('GridLayer'),
  ContourLayer: createLayerMock('ContourLayer'),
  ScreenGridLayer: createLayerMock('ScreenGridLayer'),
}));

// Mock @deck.gl/geo-layers
vi.mock('@deck.gl/geo-layers', () => ({
  TripsLayer: createLayerMock('TripsLayer'),
  H3HexagonLayer: createLayerMock('H3HexagonLayer'),
  H3ClusterLayer: createLayerMock('H3ClusterLayer'),
  MVTLayer: createLayerMock('MVTLayer'),
  TileLayer: createLayerMock('TileLayer'),
  Tile3DLayer: createLayerMock('Tile3DLayer'),
  TerrainLayer: createLayerMock('TerrainLayer'),
  GreatCircleLayer: createLayerMock('GreatCircleLayer'),
  S2Layer: createLayerMock('S2Layer'),
  GeohashLayer: createLayerMock('GeohashLayer'),
  QuadkeyLayer: createLayerMock('QuadkeyLayer'),
  _WMSLayer: createLayerMock('WMSLayer'),
}));

// Mock @deck.gl/mesh-layers
vi.mock('@deck.gl/mesh-layers', () => ({
  SimpleMeshLayer: createLayerMock('SimpleMeshLayer'),
  ScenegraphLayer: createLayerMock('ScenegraphLayer'),
}));

// Mock @deck.gl/mapbox
vi.mock('@deck.gl/mapbox', () => ({
  MapboxOverlay: MockMapboxOverlay,
}));

// Map options that mount a VMap under test into the `#map` container.
export const defaultMapOptions = {
  container: 'map',
  style: 'https://demotiles.maplibre.org/style.json',
  center: [0, 0] as [number, number],
  zoom: 2,
};

// Export mocks for use in tests
export { MockMap, MockMapboxOverlay, MockLayer, mockWorkerUrl };

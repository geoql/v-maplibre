import type { AsyncBuffer, FileMetaData } from 'hyparquet';
import type {
  BuildingCollection,
  BuildingKind,
  GeoParquetBbox,
  GeoParquetFooter,
  GeoParquetRowGroup,
} from '~/types/geoparquet';

/**
 * Fill colours by building use. Data encoding, not UI chrome: the hues stay
 * readable on the light and the dark basemap.
 */
export const BUILDING_COLORS: Record<BuildingKind, string> = {
  home: 'rgb(94 204 230)',
  apartments: 'rgb(124 92 240)',
  work: 'rgb(240 170 70)',
  other: 'rgb(140 150 170)',
};

export const BUILDING_LABELS: Record<BuildingKind, string> = {
  home: 'Homes',
  apartments: 'Apartments, hotels',
  work: 'Shops, offices, industry',
  other: 'Other',
};

const HOME_TAGS = new Set([
  'house',
  'residential',
  'detached',
  'semidetached_house',
  'terrace',
  'bungalow',
  'cabin',
  'static_caravan',
]);
const APARTMENT_TAGS = new Set(['apartments', 'dormitory', 'hotel']);
const WORK_TAGS = new Set([
  'commercial',
  'retail',
  'industrial',
  'office',
  'warehouse',
  'supermarket',
  'kiosk',
]);

/** Groups the OpenStreetMap `building` tag into the four map classes. */
export function buildingKind(tag: string | null | undefined): BuildingKind {
  if (!tag) return 'other';
  if (HOME_TAGS.has(tag)) return 'home';
  if (APARTMENT_TAGS.has(tag)) return 'apartments';
  if (WORK_TAGS.has(tag)) return 'work';
  return 'other';
}

/**
 * Reads the row groups of a GeoParquet 2.0 file from its footer.
 *
 * In GeoParquet 2.0 the geometry column has the native Parquet GEOMETRY (or
 * GEOGRAPHY) type, and every row group carries a bounding box for it in the
 * column's geospatial statistics. So a reader can tell which row groups touch
 * an area without one data byte and without a `bbox` column.
 */
export function geoParquetFooter(metadata: FileMetaData): GeoParquetFooter {
  const column = metadata.schema.find(
    (element) =>
      element.logical_type?.type === 'GEOMETRY' ||
      element.logical_type?.type === 'GEOGRAPHY',
  );
  if (!column) {
    throw new Error('The file has no native GEOMETRY or GEOGRAPHY column.');
  }

  const rowGroups: GeoParquetRowGroup[] = [];
  let rowStart = 0;
  for (const [index, group] of metadata.row_groups.entries()) {
    const rows = Number(group.num_rows);
    const chunk = group.columns.find(
      (c) => c.meta_data?.path_in_schema[0] === column.name,
    );
    const box = chunk?.meta_data?.geospatial_statistics?.bbox;
    if (!box) {
      throw new Error(`Row group ${index} has no geospatial statistics.`);
    }
    rowGroups.push({
      index,
      rowStart,
      rowEnd: rowStart + rows,
      bytes: group.columns.reduce(
        (sum, c) => sum + Number(c.meta_data?.total_compressed_size ?? 0),
        0,
      ),
      bbox: [box.xmin, box.ymin, box.xmax, box.ymax],
    });
    rowStart += rows;
  }

  return {
    version: geoMetadataVersion(metadata),
    geometryColumn: column.name,
    rows: Number(metadata.num_rows),
    rowGroups,
  };
}

/** `version` of the `geo` key-value metadata; `null` when the key is absent. */
function geoMetadataVersion(metadata: FileMetaData): string | null {
  const geo = metadata.key_value_metadata?.find((kv) => kv.key === 'geo');
  if (!geo?.value) return null;
  try {
    const parsed: unknown = JSON.parse(geo.value);
    if (parsed && typeof parsed === 'object' && 'version' in parsed) {
      return typeof parsed.version === 'string' ? parsed.version : null;
    }
  } catch {
    // Unreadable helper metadata: the native column type is enough to read.
  }
  return null;
}

/** `true` when the two boxes share at least one point. */
export function bboxIntersects(a: GeoParquetBbox, b: GeoParquetBbox): boolean {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
}

/** The row groups whose bounding box touches the view. */
export function rowGroupsInView(
  groups: GeoParquetRowGroup[],
  view: GeoParquetBbox,
): GeoParquetRowGroup[] {
  return groups.filter((group) => bboxIntersects(group.bbox, view));
}

/**
 * Decides which row groups to read and which to drop for a view, when at most
 * `cap` groups may be on the map (a phone cannot hold the whole file).
 *
 * The groups in view with the smallest bounding box come first: more of their
 * rows are near the view. A loaded group that the view no longer needs is
 * dropped only to make room, oldest first.
 */
export function planRowGroups(
  inView: GeoParquetRowGroup[],
  loaded: number[],
  cap: number,
): { load: GeoParquetRowGroup[]; evict: number[] } {
  const area = (group: GeoParquetRowGroup): number =>
    (group.bbox[2] - group.bbox[0]) * (group.bbox[3] - group.bbox[1]);
  const wanted = [...inView].sort((a, b) => area(a) - area(b)).slice(0, cap);
  const wantedIndexes = new Set(wanted.map((group) => group.index));
  const load = wanted.filter((group) => !loaded.includes(group.index));
  const overflow = loaded.length + load.length - cap;
  const evict = loaded
    .filter((index) => !wantedIndexes.has(index))
    .slice(0, Math.max(0, overflow));
  return { load, evict };
}

/** One rectangle per row group, for the outline layer on the map. */
export function rowGroupOutlines(
  groups: GeoParquetRowGroup[],
  loaded: ReadonlySet<number>,
): GeoJSON.FeatureCollection<
  GeoJSON.Polygon,
  { index: number; loaded: boolean }
> {
  return {
    type: 'FeatureCollection',
    features: groups.map((group) => {
      const [west, south, east, north] = group.bbox;
      return {
        type: 'Feature',
        properties: { index: group.index, loaded: loaded.has(group.index) },
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [west, south],
              [east, south],
              [east, north],
              [west, north],
              [west, south],
            ],
          ],
        },
      };
    }),
  };
}

const GEOMETRY_TYPES = new Set([
  'Point',
  'MultiPoint',
  'LineString',
  'MultiLineString',
  'Polygon',
  'MultiPolygon',
  'GeometryCollection',
]);

/** hyparquet decodes a native GEOMETRY value (WKB) into a GeoJSON geometry. */
function isGeometry(value: unknown): value is GeoJSON.Geometry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    typeof value.type === 'string' &&
    GEOMETRY_TYPES.has(value.type)
  );
}

/**
 * Rows of one row group (`geometry`, `building`, `name` columns) as a GeoJSON
 * collection. A row with no geometry is dropped.
 */
export function buildingsFromRows(
  rows: Record<string, unknown>[],
): BuildingCollection {
  const features: BuildingCollection['features'] = [];
  for (const row of rows) {
    if (!isGeometry(row.geometry)) continue;
    const building = typeof row.building === 'string' ? row.building : '';
    features.push({
      type: 'Feature',
      geometry: row.geometry,
      properties: {
        kind: buildingKind(building),
        building,
        name: typeof row.name === 'string' ? row.name : null,
      },
    });
  }
  return { type: 'FeatureCollection', features };
}

/** Wraps a file so each range read reports its size (for the byte counter). */
export function countingBuffer(
  buffer: AsyncBuffer,
  onRead: (bytes: number) => void,
): AsyncBuffer {
  return {
    byteLength: buffer.byteLength,
    slice(start, end) {
      onRead((end ?? buffer.byteLength) - start);
      return buffer.slice(start, end);
    },
  };
}

/** Decimal units: `19789409` → `19.8 MB`, `65536` → `66 kB`. */
export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.round(bytes / 1000)} kB`;
}

import { describe, expect, it } from 'vite-plus/test';
import type {
  BoundingBox,
  ColumnChunk,
  FileMetaData,
  SchemaElement,
} from 'hyparquet';
import {
  bboxIntersects,
  buildingKind,
  buildingsFromRows,
  countingBuffer,
  formatBytes,
  geoParquetFooter,
  planRowGroups,
  rowGroupOutlines,
  rowGroupsInView,
} from '../../app/utils/geoparquet';
import type { GeoParquetRowGroup } from '../../app/types/geoparquet';

/**
 * A footer in the shape hyparquet returns. The numbers are the first two row
 * groups of the Rhode Island buildings file (GeoParquet 2.0, DuckDB 1.5.2),
 * read from the real file on 29 Nov 2026.
 */
function footer(
  options: { geo?: string; nativeType?: boolean } = {},
): FileMetaData {
  const { geo = '{"version":"2.0.0","primary_column":"geometry"}' } = options;
  const column = (
    name: string,
    size: number,
    bbox?: BoundingBox,
  ): ColumnChunk => ({
    file_offset: 0n,
    meta_data: {
      type: 'BYTE_ARRAY',
      encodings: [],
      path_in_schema: [name],
      codec: 'ZSTD',
      num_values: 51200n,
      total_uncompressed_size: BigInt(size * 2),
      total_compressed_size: BigInt(size),
      data_page_offset: 0n,
      ...(bbox
        ? { geospatial_statistics: { bbox, geospatial_types: [6] } }
        : {}),
    },
  });
  const geometry: SchemaElement =
    options.nativeType === false
      ? { name: 'geometry', type: 'BYTE_ARRAY' }
      : {
          name: 'geometry',
          type: 'BYTE_ARRAY',
          logical_type: { type: 'GEOMETRY' },
        };
  return {
    version: 1,
    schema: [
      { name: 'duckdb_schema', num_children: 2 },
      { name: 'building', type: 'BYTE_ARRAY' },
      geometry,
    ],
    num_rows: 102400n,
    row_groups: [
      {
        columns: [
          column('building', 711341),
          column('geometry', 3463805, {
            xmin: -71.8623032,
            ymin: 41.1488477,
            xmax: -71.4915407,
            ymax: 41.583816,
          }),
        ],
        total_byte_size: 0n,
        num_rows: 51200n,
      },
      {
        columns: [
          column('building', 694534),
          column('geometry', 3237367, {
            xmin: -71.8412069,
            ymin: 41.3662417,
            xmax: -71.3989576,
            ymax: 42.017494,
          }),
        ],
        total_byte_size: 0n,
        num_rows: 51200n,
      },
    ],
    key_value_metadata: geo ? [{ key: 'geo', value: geo }] : [],
    metadata_length: 13944,
  };
}

describe('geoParquetFooter', () => {
  it('reads one bounding box and one row range per row group', () => {
    const result = geoParquetFooter(footer());

    expect(result.geometryColumn).toBe('geometry');
    expect(result.version).toBe('2.0.0');
    expect(result.rows).toBe(102400);
    expect(result.rowGroups).toEqual([
      {
        index: 0,
        rowStart: 0,
        rowEnd: 51200,
        bytes: 4175146,
        bbox: [-71.8623032, 41.1488477, -71.4915407, 41.583816],
      },
      {
        index: 1,
        rowStart: 51200,
        rowEnd: 102400,
        bytes: 3931901,
        bbox: [-71.8412069, 41.3662417, -71.3989576, 42.017494],
      },
    ]);
  });

  it('reads a file that has native types and no geo metadata', () => {
    expect(geoParquetFooter(footer({ geo: '' })).version).toBeNull();
  });

  it('does not fail on geo metadata that is not JSON', () => {
    expect(geoParquetFooter(footer({ geo: '{not json' })).version).toBeNull();
  });

  it('rejects a file with no native geometry column', () => {
    expect(() => geoParquetFooter(footer({ nativeType: false }))).toThrow(
      'no native GEOMETRY or GEOGRAPHY column',
    );
  });
});

describe('bboxIntersects', () => {
  it.each([
    ['overlap', [0, 0, 2, 2], [1, 1, 3, 3], true],
    ['one inside the other', [0, 0, 10, 10], [4, 4, 5, 5], true],
    ['a shared edge', [0, 0, 1, 1], [1, 0, 2, 1], true],
    ['apart in longitude', [0, 0, 1, 1], [1.5, 0, 2, 1], false],
    ['apart in latitude', [0, 0, 1, 1], [0, 2, 1, 3], false],
  ] as const)('%s', (_label, a, b, expected) => {
    expect(bboxIntersects([...a], [...b])).toBe(expected);
    expect(bboxIntersects([...b], [...a])).toBe(expected);
  });
});

describe('rowGroupsInView', () => {
  const groups: GeoParquetRowGroup[] = geoParquetFooter(footer()).rowGroups;

  // Block Island (41.17° N, 71.58° W) is only inside the first group's box.
  it('picks only the row group around Block Island', () => {
    const view: [number, number, number, number] = [
      -71.62, 41.14, -71.53, 41.2,
    ];
    expect(rowGroupsInView(groups, view).map((g) => g.index)).toEqual([0]);
  });

  // Woonsocket (42.00° N, 71.51° W) is north of the first group's box.
  it('picks only the second row group around Woonsocket', () => {
    const view: [number, number, number, number] = [
      -71.54, 41.98, -71.48, 42.01,
    ];
    expect(rowGroupsInView(groups, view).map((g) => g.index)).toEqual([1]);
  });

  it('picks no row group over the open Atlantic', () => {
    expect(rowGroupsInView(groups, [-60, 30, -59, 31])).toEqual([]);
  });
});

describe('planRowGroups', () => {
  const group = (
    index: number,
    bbox: [number, number, number, number],
  ): GeoParquetRowGroup => ({ index, rowStart: 0, rowEnd: 1, bytes: 1, bbox });
  const wide = group(0, [0, 0, 10, 10]);
  const medium = group(1, [0, 0, 5, 5]);
  const tight = group(2, [0, 0, 1, 1]);

  it('reads every group in view when the cap allows it', () => {
    expect(planRowGroups([wide, medium, tight], [], 6)).toEqual({
      load: [tight, medium, wide],
      evict: [],
    });
  });

  it('reads the groups with the smallest boxes when the cap is lower', () => {
    expect(planRowGroups([wide, medium, tight], [], 2)).toEqual({
      load: [tight, medium],
      evict: [],
    });
  });

  it('does not read a group that is on the map already', () => {
    expect(planRowGroups([medium, tight], [2], 2)).toEqual({
      load: [medium],
      evict: [],
    });
  });

  it('drops the oldest group that the view no longer needs, to make room', () => {
    // Groups 7 and 8 are on the map (7 is older); the view needs 1 and 2.
    expect(planRowGroups([medium, tight], [7, 8], 2)).toEqual({
      load: [tight, medium],
      evict: [7, 8],
    });
    expect(planRowGroups([tight], [7, 8], 2)).toEqual({
      load: [tight],
      evict: [7],
    });
  });

  it('keeps a group out of view when there is room for it', () => {
    expect(planRowGroups([tight], [7], 2)).toEqual({
      load: [tight],
      evict: [],
    });
  });
});

describe('rowGroupOutlines', () => {
  it('draws a closed rectangle per row group and marks the loaded ones', () => {
    const outlines = rowGroupOutlines(
      [{ index: 3, rowStart: 0, rowEnd: 10, bytes: 1, bbox: [1, 2, 3, 4] }],
      new Set([3]),
    );

    expect(outlines.features).toHaveLength(1);
    expect(outlines.features[0]?.properties).toEqual({
      index: 3,
      loaded: true,
    });
    expect(outlines.features[0]?.geometry.coordinates).toEqual([
      [
        [1, 2],
        [3, 2],
        [3, 4],
        [1, 4],
        [1, 2],
      ],
    ]);
  });
});

describe('buildingKind', () => {
  it.each([
    ['house', 'home'],
    ['residential', 'home'],
    ['apartments', 'apartments'],
    ['retail', 'work'],
    ['industrial', 'work'],
    ['yes', 'other'],
    ['shed', 'other'],
    [null, 'other'],
  ] as const)('%s → %s', (tag, kind) => {
    expect(buildingKind(tag)).toBe(kind);
  });
});

describe('buildingsFromRows', () => {
  it('keeps the geometry and drops a row without one', () => {
    const point = { type: 'Point', coordinates: [-71.31, 41.49] };
    const result = buildingsFromRows([
      { geometry: point, building: 'house', name: 'Hunter House' },
      { geometry: null, building: 'yes', name: null },
      { geometry: 'not a geometry', building: 'yes', name: null },
      { geometry: point, building: null, name: null },
    ]);

    expect(result.features).toEqual([
      {
        type: 'Feature',
        geometry: point,
        properties: { kind: 'home', building: 'house', name: 'Hunter House' },
      },
      {
        type: 'Feature',
        geometry: point,
        properties: { kind: 'other', building: '', name: null },
      },
    ]);
  });
});

describe('countingBuffer', () => {
  it('reports the size of each range read, also for an open-ended one', async () => {
    const reads: number[] = [];
    const buffer = countingBuffer(
      {
        byteLength: 1000,
        slice: (start, end) => new ArrayBuffer((end ?? 1000) - start),
      },
      (bytes) => reads.push(bytes),
    );

    const first = await buffer.slice(100, 350);
    await buffer.slice(900);

    expect(first.byteLength).toBe(250);
    expect(reads).toEqual([250, 100]);
    expect(buffer.byteLength).toBe(1000);
  });
});

describe('formatBytes', () => {
  it.each([
    [19_789_409, '19.8 MB'],
    [2_745_002, '2.7 MB'],
    [65_536, '66 kB'],
    [13_944, '14 kB'],
  ])('%i → %s', (bytes, label) => {
    expect(formatBytes(bytes)).toBe(label);
  });
});

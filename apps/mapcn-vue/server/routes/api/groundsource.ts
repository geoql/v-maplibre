import { createError, getQuery, type RequestEvent } from 'nuxt/server';
import type {
  GroundsourceRow,
  GroundsourceApiResponse,
} from '../../types/groundsource';

/** The table changes only when the dataset is loaded again. */
const CACHE_SECONDS = 60 * 60 * 24;
const LOCAL_DB_PATH = '/tmp/groundsource.db';

const DATA_QUERY =
  'SELECT id, lon, lat, area_km2, CAST(substr(start_date, 1, 4) AS INTEGER) AS start_year FROM events WHERE id > ? ORDER BY id LIMIT ?';
const COUNT_QUERY = 'SELECT COUNT(*) as total FROM events';

function buildResponse(
  rows: GroundsourceRow[],
  total: number,
  limit: number,
): GroundsourceApiResponse {
  const data: [number, number, number, number][] = rows.map((row) => [
    row.lon,
    row.lat,
    row.area_km2,
    row.start_year,
  ]);
  const lastRow = rows.at(-1);
  const nextCursor = rows.length === limit && lastRow ? lastRow.id : null;
  return { total, nextCursor, data };
}

async function queryD1(
  db: {
    prepare: (query: string) => {
      bind: (...args: unknown[]) => {
        all: <T>() => Promise<{ results: T[] }>;
        first: <T>(col?: string) => Promise<T | null>;
      };
      first: <T>(col?: string) => Promise<T | null>;
    };
  },
  cursor: number,
  limit: number,
): Promise<GroundsourceApiResponse> {
  const total = (await db.prepare(COUNT_QUERY).first<number>('total')) ?? 0;
  const { results } = await db
    .prepare(DATA_QUERY)
    .bind(cursor, limit)
    .all<GroundsourceRow>();
  return buildResponse(results, total, limit);
}

async function querySqlite(
  cursor: number,
  limit: number,
): Promise<GroundsourceApiResponse> {
  const { default: Database } = await import('better-sqlite3');
  const db = new Database(LOCAL_DB_PATH, { readonly: true });

  try {
    const countRow = db.prepare(COUNT_QUERY).get() as { total: number };
    const total = countRow.total;
    const rows = db.prepare(DATA_QUERY).all(cursor, limit) as GroundsourceRow[];
    return buildResponse(rows, total, limit);
  } finally {
    db.close();
  }
}

/** The page a request asks for; a 400 for anything that is not a page start. */
function pageCursor(event: RequestEvent): number {
  const query = getQuery(event);
  const cursor = groundsourceCursor(query.cursor, query.limit);
  if (cursor === null) {
    throw createError({
      status: 400,
      statusText: 'Bad Request',
      data: { cursor: `a multiple of ${GROUNDSOURCE_PAGE}` },
    });
  }
  return cursor;
}

/**
 * GET /api/groundsource?cursor=<page start> — one page of 500,000 flood
 * events. The table has millions of rows and each page is a full read, so a
 * page is read once and then kept in the edge cache: the key is the page
 * start only.
 */
export default defineEdgeCachedHandler(
  async (event: RequestEvent): Promise<GroundsourceApiResponse> => {
    const cursor = pageCursor(event);
    const d1 = workerEnv(event)?.DB;
    if (d1) {
      return queryD1(d1, cursor, GROUNDSOURCE_PAGE);
    }

    return querySqlite(cursor, GROUNDSOURCE_PAGE);
  },
  {
    maxAge: CACHE_SECONDS,
    key: (event) => `/api/groundsource?cursor=${pageCursor(event)}`,
  },
);

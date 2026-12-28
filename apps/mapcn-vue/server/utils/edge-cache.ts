import {
  defineEventHandler,
  getRequestURL,
  type RequestEvent,
} from 'nuxt/server';
import { workerWaitUntil } from './worker';

/** The part of the Workers Cache API this module uses. */
export interface EdgeCache {
  match(key: string): Promise<Response | undefined>;
  put(key: string, response: Response): Promise<void>;
}

export interface CachedJsonOptions<T> {
  url: string;
  method: string;
  /** Seconds the response stays cached. */
  maxAge: number;
  /** `caches.default` on Workers; undefined in dev and prerender. */
  cache: EdgeCache | undefined;
  waitUntil: (promise: Promise<unknown>) => void;
  produce: () => Promise<T>;
}

/**
 * Serves a GET response from the edge cache, or runs `produce` and caches its
 * JSON. Nothing is shared between requests in memory: each request reads the
 * cache, and on a miss runs its own `produce`.
 *
 * This replaces Nitro's `defineCachedEventHandler`, which keeps the first
 * request's in-flight promise in module scope and hands it to later requests.
 * On Workers a promise can only settle in the request that created it, so a
 * cancelled first request made every later request on that isolate fail with
 * "This promise was created by a request that has since ended".
 */
export async function cachedJsonResponse<T>(
  options: CachedJsonOptions<T>,
): Promise<Response> {
  const { url, method, maxAge, cache, waitUntil, produce } = options;
  const cacheable = cache !== undefined && method === 'GET';

  if (cacheable) {
    const hit = await cache.match(url);
    if (hit) return forVisitor(hit, maxAge);
  }

  const response = Response.json(await produce(), {
    headers: { 'cache-control': `public, max-age=${maxAge}` },
  });
  if (cacheable) waitUntil(cache.put(url, response.clone()));
  return forVisitor(response, maxAge);
}

/**
 * The answer as the visitor gets it. The copy in the edge cache is `public`
 * (the Cache API stores nothing else); the routes that use this module need
 * an API pass, so the browser may keep the answer but a shared cache may not.
 */
function forVisitor(response: Response, maxAge: number): Response {
  const headers = new Headers(response.headers);
  headers.set('cache-control', `private, max-age=${maxAge}`);
  return new Response(response.body, { status: response.status, headers });
}

/** `caches.default` when running on Workers. */
export function workersCache(): EdgeCache | undefined {
  const storage = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return storage?.default;
}

/**
 * Event-handler wrapper around {@link cachedJsonResponse}. The cache key is
 * the full request URL, so the query string is part of it. A route whose
 * answer depends on a few validated inputs only gives `key`: the path and
 * query built from those inputs, so a parameter that changes nothing cannot
 * make a new cache entry. `key` may throw the route's 400.
 */
export function defineEdgeCachedHandler<T>(
  handler: (event: RequestEvent) => Promise<T>,
  options: { maxAge: number; key?: (event: RequestEvent) => string },
) {
  return defineEventHandler((event: RequestEvent) =>
    cachedJsonResponse({
      url: options.key
        ? new URL(options.key(event), getRequestURL(event).origin).href
        : getRequestURL(event).href,
      method: event.req.method,
      maxAge: options.maxAge,
      cache: workersCache(),
      waitUntil: (promise) => workerWaitUntil(event, promise),
      produce: () => handler(event),
    }),
  );
}

import type { H3Event } from 'nitro/h3';
import type { RequestEvent } from 'nuxt/server';
import type { WorkerEnv, WorkerRuntime } from '~~/server/types/cloudflare';

/** An event with its request, which is all a Nitro `request` hook gets. */
export type WithRequest = Pick<RequestEvent, 'req'>;

/**
 * What Cloudflare hands over with a request: the bindings and the execution
 * context. Nitro keeps them on the request (`event.req.runtime.cloudflare`);
 * `nuxt dev` and the prerender build have none.
 */
export function workerRuntime(event: WithRequest): WorkerRuntime | undefined {
  const request: H3Event['req'] = event.req;
  return request.runtime?.cloudflare as WorkerRuntime | undefined;
}

/** The bindings of the Worker (D1, rate limits); undefined off Cloudflare. */
export function workerEnv(event: WithRequest): WorkerEnv | undefined {
  return workerRuntime(event)?.env;
}

/**
 * Lends the bindings to a request that came with none. Nitro hands the runtime
 * on when a handler calls with its event (`serverFetch(event, path)`), and not
 * for a plain `$fetch(path)`. A request with a runtime keeps its own.
 */
export function lendWorkerEnv(event: WithRequest): void {
  const env = globalThis.__env__;
  if (!env || workerRuntime(event)) return;
  Object.assign(event.req, {
    runtime: { name: 'cloudflare', cloudflare: { env } },
  });
}

/** Lets `promise` finish after the answer is sent. */
export function workerWaitUntil(
  event: WithRequest,
  promise: Promise<unknown>,
): void {
  const request: H3Event['req'] = event.req;
  request.waitUntil?.(promise);
}

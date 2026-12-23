import {
  createError,
  defineEventHandler,
  getCookie,
  getRequestHeader,
  useRuntimeConfig,
  type RequestEvent,
} from 'nuxt/server';
import {
  API_PASS,
  API_REFUSALS,
  apiGuardVerdict,
  guardedPath,
  refusalHeaders,
} from '~~/server/utils/api-pass';
import { workerEnv } from '~~/server/utils/worker';

/**
 * Runs before every route: `/api/**` and `/demo-assets/**` answer only a
 * browser that holds an API pass (rules in server/utils/api-pass.ts). The
 * agent surfaces (`/mcp`, `/a2a`, `/r/*`, `/.well-known/*`) are not guarded.
 *
 * A call that a handler makes inside the Worker gets no exception: some
 * routes fetch a path that the visitor chose (the share-image route
 * `/_og/r/<path>` of nuxt-og-image). Server code imports the function it
 * needs. `nuxt dev` and the prerender build have no visitors and no guard.
 */
export default defineEventHandler(async (event: RequestEvent) => {
  if (import.meta.dev || import.meta.prerender) return;
  const { pathname } = event.url;
  if (!guardedPath(pathname)) return;

  const verdict = await apiGuardVerdict(
    {
      pathname,
      secFetchSite: getRequestHeader(event, 'sec-fetch-site'),
      pass: getCookie(event, API_PASS.cookie),
      ip: getRequestHeader(event, 'cf-connecting-ip') ?? '',
      userAgent: getRequestHeader(event, 'user-agent') ?? '',
    },
    useRuntimeConfig().apiPass.secret,
    Date.now(),
    workerEnv(event)?.API_LIMITER,
  );
  if (verdict.ok) return;

  const headers = refusalHeaders(verdict);
  // A tile or a splat chunk has no use for an error document.
  if (!pathname.startsWith('/api/'))
    return new Response(null, { status: verdict.status, headers });
  throw createError({
    status: verdict.status,
    statusText: API_REFUSALS[verdict.reason],
    data: { pass: verdict.reason },
    headers,
  });
});

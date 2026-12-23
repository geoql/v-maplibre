import type { H3Event } from 'h3';
import {
  API_PASS,
  API_REFUSALS,
  apiGuardVerdict,
  guardedPath,
} from '~~/server/utils/api-pass';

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
export default defineEventHandler(async (event: H3Event) => {
  if (import.meta.dev || import.meta.prerender) return;
  const pathname = event.path.split('?')[0] ?? '';
  if (!guardedPath(pathname)) return;

  const verdict = await apiGuardVerdict(
    {
      pathname,
      secFetchSite: getRequestHeader(event, 'sec-fetch-site'),
      pass: getCookie(event, API_PASS.cookie),
      ip: getRequestHeader(event, 'cf-connecting-ip') ?? '',
      userAgent: getRequestHeader(event, 'user-agent') ?? '',
    },
    useRuntimeConfig(event).apiPass.secret,
    Date.now(),
    event.context.cloudflare?.env?.API_LIMITER,
  );
  if (verdict.ok) return;

  setResponseHeader(event, 'cache-control', 'no-store');
  if (verdict.status === 429) setResponseHeader(event, 'retry-after', 60);
  // A tile or a splat chunk has no use for an error document.
  if (!pathname.startsWith('/api/')) {
    setResponseStatus(event, verdict.status);
    return null;
  }
  throw createError({
    statusCode: verdict.status,
    statusMessage: API_REFUSALS[verdict.reason],
    data: { pass: verdict.reason },
  });
});

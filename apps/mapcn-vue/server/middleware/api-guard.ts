import type { H3Event } from 'h3';
import {
  API_PASS,
  API_REFUSALS,
  apiGuardVerdict,
  eventFromEdge,
  guardedPath,
} from '~~/server/utils/api-pass';

/**
 * Runs before every route: `/api/**` and `/demo-assets/**` answer only a
 * browser that holds an API pass (rules in server/utils/api-pass.ts). The
 * agent surfaces (`/mcp`, `/a2a`, `/r/*`, `/.well-known/*`) are not guarded.
 * A call that a handler makes inside the Worker, with the context of its
 * request, is not guarded either; the mark that tells the two apart comes
 * from server/plugins/api-pass-edge.ts. An event with no mark needs a pass.
 */
export default defineEventHandler(async (event: H3Event) => {
  const fromEdge = eventFromEdge(
    Boolean(import.meta.dev || import.meta.prerender),
    event.context.apiPassInner,
  );
  const pathname = event.path.split('?')[0] ?? '';
  if (!fromEdge || !guardedPath(pathname)) return;

  const verdict = await apiGuardVerdict(
    {
      pathname,
      fromEdge,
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

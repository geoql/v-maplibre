import type { H3Event } from 'h3';
import { isInnerCall } from '~~/server/utils/api-pass';

/** The Cloudflare requests this isolate has started to handle. */
const edgeRequests = new WeakSet<object>();

/**
 * Marks each event before any middleware runs: `apiPassInner` is true for a
 * call that a handler makes inside the Worker with the context of its request
 * (a page that reads the API while it renders, the Markdown negotiation). It
 * is false for the request that Cloudflare handed over. The guard
 * (server/middleware/api-guard.ts) lets only the marked calls through with no
 * pass. The `request` hook runs first for every event, so the request from
 * the edge is always the first one seen for its Cloudflare `Request`.
 */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event: H3Event) => {
    event.context.apiPassInner = isInnerCall(
      edgeRequests,
      event.context.cloudflare?.request,
    );
  });
});

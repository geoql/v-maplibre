import {
  defineEventHandler,
  getRequestHeader,
  getRequestURL,
  getRouterParam,
  useRuntimeConfig,
  type RequestEvent,
} from 'nuxt/server';
import { proxyDemoAsset } from '../../utils/demo-assets';
import { workersCache } from '../../utils/edge-cache';

/**
 * /demo-assets/** — key-holding proxy for the demo datasets (allowlist and
 * header rules in server/utils/demo-assets.ts). The API base URL and key are
 * Worker secrets (NUXT_DEMO_ASSETS_API_BASE / NUXT_DEMO_ASSETS_API_KEY) and
 * never reach the browser.
 */
export default defineEventHandler((event: RequestEvent) =>
  proxyDemoAsset(
    {
      method: event.req.method,
      path: getRouterParam(event, 'path') ?? '',
      headers: event.req.headers,
      origin: getRequestURL(event).origin,
      clientIp: getRequestHeader(event, 'cf-connecting-ip'),
    },
    useRuntimeConfig().demoAssets,
    fetch,
    {
      cache: workersCache(),
      waitUntil: (promise) => workerWaitUntil(event, promise),
      limiter: workerEnv(event)?.DEMO_ASSETS_LIMITER,
    },
  ),
);

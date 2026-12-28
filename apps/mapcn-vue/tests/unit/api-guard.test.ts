import { readdirSync } from 'node:fs';
import { H3 } from 'h3';
import type { H3Event } from 'h3';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test';
import { signPass } from '../../server/utils/api-pass';

/**
 * The guard as the Worker runs it: the real plugins, the real middleware and
 * the real h3 router, with one stand-in route for each kind of path. h3
 * decodes the path before the router reads it, and an earlier draft of the
 * guard read the raw URL, so `/api/%63onvoy-routes` reached the route with no
 * pass. These tests fail on any change that lets the two read different paths.
 */

vi.mock(
  '~~/server/utils/api-pass',
  () => import('../../server/utils/api-pass'),
);
vi.mock('~~/server/utils/worker', () => import('../../server/utils/worker'));
vi.mock('nuxt/server', async (original) => ({
  ...(await original<typeof import('nuxt/server')>()),
  useRuntimeConfig: () => ({ apiPass: { secret: 'k'.repeat(64) } }),
}));

const SECRET = 'k'.repeat(64);
const ORIGIN = 'https://mapcn-vue.geoql.in';
const IP = '203.0.113.7';
const AGENT = 'Mozilla/5.0 (Macintosh) Chrome/143.0';

type Limiter = { limit: () => Promise<{ success: boolean }> };
type RequestHook = (event: H3Event) => void;

const allow: Limiter = { limit: async () => ({ success: true }) };
const requestHooks: RequestHook[] = [];
const app = new H3({
  onRequest(event) {
    for (const hook of requestHooks) hook(event);
  },
});

const PLUGINS = new URL('../../server/plugins/', import.meta.url);

beforeAll(async () => {
  const hooks = {
    hook(name: string, hook: RequestHook) {
      if (name === 'request') requestHooks.push(hook);
    },
  };
  // Nitro loads the plugins in the order of their file names.
  for (const file of readdirSync(PLUGINS).sort()) {
    const { default: plugin } = await import(new URL(file, PLUGINS).href);
    Reflect.apply(plugin, undefined, [{ hooks }]);
  }
  // Nitro keeps the bindings here for code that has no request.
  vi.stubGlobal('__env__', { API_LIMITER: allow });
  const { default: guard } = await import('../../server/middleware/api-guard');

  // Nitro runs the `request` hook first, then the middleware, then the router.
  app
    .use(guard)
    .get('/api/convoy-routes', () => ({ route: 'convoy' }))
    .get('/api/_nuxt_icon/:collection', () => ({ route: 'icon' }))
    .post('/api/session', () => ({ route: 'session' }))
    .get('/demo-assets/**', () => ({ route: 'assets' }))
    .get('/mcp', () => ({ route: 'mcp' }))
    // As the share-image route of nuxt-og-image does: fetch the path that the
    // visitor gives, in this process, with the runtime and the headers of the
    // visit. Nitro copies the runtime to the new request.
    .get('/_og/r/**', async ({ req, url }) => {
      const path = url.pathname.slice('/_og/r'.length);
      const call = new Request(`${ORIGIN}${path}`, { headers: req.headers });
      const runtime = { ...req.runtime };
      const inner = await app.fetch(Object.assign(call, { runtime }));
      return { inner: inner.status };
    });
});

afterAll(() => {
  vi.unstubAllGlobals();
});

/** The runtime that Nitro puts on a request from Cloudflare, one for each. */
function workerRuntime(limiter: Limiter | undefined) {
  return { cloudflare: { env: { API_LIMITER: limiter } } };
}

/** A request as Cloudflare hands it to the Worker. */
function fromEdge(
  path: string,
  headers: Record<string, string> = {},
  runtime = workerRuntime(allow),
  method = 'GET',
) {
  const request = new Request(`${ORIGIN}${path}`, { method, headers });
  return {
    runtime,
    answer: Promise.resolve(app.fetch(Object.assign(request, { runtime }))),
  };
}

const browser = {
  'sec-fetch-site': 'same-origin',
  'cf-connecting-ip': IP,
  'user-agent': AGENT,
};

async function withPass(): Promise<Record<string, string>> {
  const pass = await signPass(SECRET, Date.now(), IP, AGENT);
  return { ...browser, cookie: `__Host-api_pass=${pass}; api_ready=1` };
}

describe('the API guard on the Worker', () => {
  it('lets a browser with a pass reach the route', async () => {
    const response = await fromEdge('/api/convoy-routes', await withPass())
      .answer;
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ route: 'convoy' });
  });

  it('refuses a request with forged browser headers and no pass', async () => {
    const response = await fromEdge('/api/convoy-routes', browser).answer;
    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('no-store');
    const body: { data?: unknown } = await response.json();
    expect(body.data).toEqual({ pass: 'challenge' });
  });

  it('refuses a request that is not a fetch of our own page', async () => {
    const response = await fromEdge('/api/convoy-routes', {
      'cf-connecting-ip': IP,
      'user-agent': 'curl/8.7.1',
    }).answer;
    expect(response.status).toBe(403);
  });

  // Each of these paths is the same route to the router.
  const disguised = [
    '/api/%63onvoy-routes',
    '/%61pi/convoy-routes',
    '/%61%70%69/convoy-routes',
    '/api/convoy%2Droutes',
    '/api/convoy-routes?next=/mcp',
  ];

  it.each(disguised)('reads %s as the router does: the route', async (path) => {
    const response = await fromEdge(path, await withPass()).answer;
    expect(await response.json()).toEqual({ route: 'convoy' });
  });

  it.each(disguised)('refuses %s with no pass', async (path) => {
    const response = await fromEdge(path, browser).answer;
    expect(response.status).toBe(401);
  });

  it('refuses a demo asset with no pass, with a bare status', async () => {
    const response = await fromEdge('/demo-assets/tiles/a/1/2/3.png', browser)
      .answer;
    expect(response.status).toBe(401);
    expect(await response.text()).toBe('');
  });

  it('leaves the open surfaces open', async () => {
    const mcp = await fromEdge('/mcp').answer;
    expect(await mcp.json()).toEqual({ route: 'mcp' });
    const icon = await fromEdge('/api/_nuxt_icon/lucide.json?icons=map').answer;
    expect(await icon.json()).toEqual({ route: 'icon' });
    const session = await fromEdge(
      '/api/session',
      {},
      workerRuntime(allow),
      'POST',
    ).answer;
    expect(await session.json()).toEqual({ route: 'session' });
  });

  it('does not open a path that only starts like an open one', async () => {
    for (const path of [
      '/api/_nuxt_icon/lucide.json/../../convoy-routes',
      '/api/session/../convoy-routes',
      '/api/sessions',
      '/api/_nuxt_icon/a/b.json',
    ]) {
      const response = await fromEdge(path, browser).answer;
      expect(response.status, path).not.toBe(200);
    }
  });

  it('refuses a call that a handler makes inside the Worker for a visitor with no pass', async () => {
    for (const path of [
      '/api/convoy-routes',
      '/demo-assets/tiles/a/1/2/3.png',
    ]) {
      const response = await fromEdge(`/_og/r${path}`, browser).answer;
      expect(await response.json(), path).toEqual({ inner: 401 });
    }
  });

  it('holds a call inside the Worker to the pass of its visitor', async () => {
    const response = await fromEdge(
      '/_og/r/api/convoy-routes',
      await withPass(),
    ).answer;
    expect(await response.json()).toEqual({ inner: 200 });
  });

  it('guards a call made inside the Worker with no runtime', async () => {
    // server/plugins/worker-env.ts lends it the bindings, not a pass.
    const call = new Request(`${ORIGIN}/api/convoy-routes`);
    const response = await app.fetch(call);
    expect(call).toHaveProperty('runtime.cloudflare.env.API_LIMITER', allow);
    expect(response.status).toBe(403);
  });

  it('refuses an API call when the limit says no or the binding is missing', async () => {
    const full: Limiter = { limit: async () => ({ success: false }) };
    for (const limiter of [full, undefined]) {
      const response = await fromEdge(
        '/api/convoy-routes',
        await withPass(),
        workerRuntime(limiter),
      ).answer;
      expect(response.status).toBe(429);
      expect(response.headers.get('retry-after')).toBe('60');
    }
  });
});

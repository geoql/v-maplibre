import {
  createApp,
  createError,
  createRouter,
  defineEventHandler,
  getCookie,
  getRequestHeader,
  setResponseHeader,
  setResponseStatus,
  toWebHandler,
} from 'h3';
import type { H3Event } from 'h3';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vite-plus/test';
import { signPass } from '../../server/utils/api-pass';

/**
 * The guard as the Worker runs it: the real plugin, the real middleware and
 * the real h3 router, with one stand-in route for each kind of path. h3
 * decodes the path before the router reads it, and an earlier draft of the
 * guard read the raw URL, so `/api/%63onvoy-routes` reached the route with no
 * pass. These tests fail on any change that lets the two read different paths.
 */

vi.mock(
  '~~/server/utils/api-pass',
  () => import('../../server/utils/api-pass'),
);

const SECRET = 'k'.repeat(64);
const ORIGIN = 'https://mapcn-vue.geoql.in';
const IP = '203.0.113.7';
const AGENT = 'Mozilla/5.0 (Macintosh) Chrome/143.0';

type Limiter = { limit: () => Promise<{ success: boolean }> };
type RequestHook = (event: H3Event) => void;

const allow: Limiter = { limit: async () => ({ success: true }) };
let handle: ReturnType<typeof toWebHandler>;

beforeAll(async () => {
  // The Nitro auto-imports the two files use.
  vi.stubGlobal('defineEventHandler', defineEventHandler);
  vi.stubGlobal('getRequestHeader', getRequestHeader);
  vi.stubGlobal('getCookie', getCookie);
  vi.stubGlobal('setResponseHeader', setResponseHeader);
  vi.stubGlobal('setResponseStatus', setResponseStatus);
  vi.stubGlobal('createError', createError);
  vi.stubGlobal('useRuntimeConfig', () => ({ apiPass: { secret: SECRET } }));
  vi.stubGlobal('defineNitroPlugin', (plugin: unknown) => plugin);

  const { default: plugin } =
    await import('../../server/plugins/api-pass-edge');
  const { default: guard } = await import('../../server/middleware/api-guard');

  let mark: RequestHook = () => {};
  const hooks = {
    hook(name: string, hook: RequestHook) {
      if (name === 'request') mark = hook;
    },
  };
  Reflect.apply(plugin, undefined, [{ hooks }]);

  // Nitro runs the `request` hook first, then the middleware, then the router.
  const app = createApp({ onRequest: (event) => mark(event) });
  app.use(guard);
  const route = (name: string) => defineEventHandler(() => ({ route: name }));
  app.use(
    createRouter()
      .get('/api/convoy-routes', route('convoy'))
      .get('/api/_nuxt_icon/:collection', route('icon'))
      .post('/api/session', route('session'))
      .get('/demo-assets/**', route('assets'))
      .get('/mcp', route('mcp')),
  );
  handle = toWebHandler(app);
});

afterAll(() => vi.unstubAllGlobals());

/** A request as Cloudflare hands it to the Worker. */
function fromEdge(
  path: string,
  headers: Record<string, string> = {},
  limiter: Limiter | undefined = allow,
  method = 'GET',
) {
  const request = new Request(`${ORIGIN}${path}`, { method, headers });
  const context = {
    cloudflare: { request, env: { API_LIMITER: limiter } },
  };
  return { request, context, answer: handle(request, context) };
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
    const session = await fromEdge('/api/session', {}, allow, 'POST').answer;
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

  it('lets a call through that a handler makes with the context of its request', async () => {
    // The page request from the edge comes first and is not an API call.
    const page = fromEdge('/mcp');
    await page.answer;
    const inner = await handle(
      new Request(`${ORIGIN}/api/convoy-routes`),
      page.context,
    );
    expect(await inner.json()).toEqual({ route: 'convoy' });
  });

  it('does not take the first request with a context for a call from inside', async () => {
    const first = await fromEdge('/api/convoy-routes', browser).answer;
    expect(first.status).toBe(401);
  });

  it('guards a call made inside the Worker with no context', async () => {
    const response = await handle(new Request(`${ORIGIN}/api/convoy-routes`));
    expect(response.status).toBe(403);
  });

  it('refuses an API call when the limit says no or the binding is missing', async () => {
    const full: Limiter = { limit: async () => ({ success: false }) };
    for (const limiter of [full, undefined]) {
      const request = new Request(`${ORIGIN}/api/convoy-routes`, {
        headers: await withPass(),
      });
      const response = await handle(request, {
        cloudflare: { request, env: { API_LIMITER: limiter } },
      });
      expect(response.status).toBe(429);
      expect(response.headers.get('retry-after')).toBe('60');
    }
  });
});

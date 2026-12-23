import { readFileSync } from 'node:fs';
import { H3, HTTPError, mockEvent, type H3Event } from 'h3';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { lendWorkerEnv, workerEnv } from '../../server/utils/worker';

const read = (file: string) =>
  readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('lendWorkerEnv', () => {
  // Nuxt Content asks for the tables of a page with a plain `$fetch`.
  const contentQuery = () =>
    mockEvent('http://localhost/__nuxt_content/docs/query');

  it('gives the bindings to a request that came with none', () => {
    const env = { ASSETS: { fetch: vi.fn() } };
    vi.stubGlobal('__env__', env);
    const event = contentQuery();
    expect(workerEnv(event)).toBeUndefined();
    lendWorkerEnv(event);
    expect(workerEnv(event)).toBe(env);
  });

  it('leaves the runtime of a request from Cloudflare as it is', () => {
    vi.stubGlobal('__env__', { DB: 'other' });
    const event = contentQuery();
    const cloudflare = { env: { DB: 'own' } };
    Object.assign(event.req, { runtime: { name: 'cloudflare', cloudflare } });
    lendWorkerEnv(event);
    expect(event.req).toHaveProperty('runtime.cloudflare', cloudflare);
    expect(workerEnv(event)).toBe(cloudflare.env);
  });

  it('adds nothing off Cloudflare', () => {
    const event = contentQuery();
    lendWorkerEnv(event);
    expect(event.req).not.toHaveProperty('runtime');
  });
});

describe('the Content-Security-Policy', () => {
  // Nitro 3 sets the headers of a route rule after the page rendered, so a
  // policy there replaces the nonce policy and the site loses its A+.
  it('is in no route rule', () => {
    const config = read('nuxt.config.ts');
    const rules = config.slice(config.indexOf('\n  routeRules: {'));
    expect(rules).not.toMatch(/Content-Security-Policy'/i);
  });

  it('covers every static file, with no nonce', () => {
    const [, block = ''] = read('public/_headers').split('\n/*\n');
    const policy = block.match(/^ {2}Content-Security-Policy: (.+)$/m)?.[1];
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).not.toContain('nonce');
  });

  describe('of an answer that the Worker makes', () => {
    type ResponseHook = (response: Response, event: H3Event) => void;

    /** The policy of each answer, with the real plugin on the real h3. */
    async function policyOf(path: string): Promise<string | null> {
      const { default: plugin } =
        await import('../../server/plugins/answer-policy');
      let onResponse: ResponseHook = () => {};
      const hooks = {
        hook(name: string, hook: ResponseHook) {
          if (name === 'response') onResponse = hook;
        },
      };
      Reflect.apply(plugin, undefined, [{ hooks }]);
      const app = new H3({ silent: true, onResponse })
        .get('/page', ({ res }) => {
          res.headers.set('content-security-policy', "script-src 'nonce-x'");
          return '<!doctype html>';
        })
        .get('/json', () => ({ ok: true }))
        .get('/refusal', () => {
          throw new HTTPError({ status: 403 });
        });
      const response = await app.request(path);
      return response.headers.get('content-security-policy');
    }

    it('stays as it is on a page', async () => {
      expect(await policyOf('/page')).toBe("script-src 'nonce-x'");
    });

    it('loads nothing and allows no frame on any other answer', async () => {
      for (const path of ['/json', '/refusal', '/no-such-route']) {
        const policy = await policyOf(path);
        expect(policy, path).toContain("default-src 'none'");
        expect(policy, path).toContain("frame-ancestors 'none'");
      }
    });
  });
});

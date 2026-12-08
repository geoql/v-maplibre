import { createHash, createHmac } from 'node:crypto';
import { describe, expect, it } from 'vite-plus/test';
import {
  API_PASS,
  apiGuardVerdict,
  apiSessionAnswer,
  apiSessionGate,
  guardedPath,
  hostnameList,
  eventFromEdge,
  isEdgeRequest,
  isInnerCall,
  sessionToken,
  signPass,
  verifyPass,
  verifyTurnstile,
} from '../../server/utils/api-pass';
import {
  API_PASS_ACTION,
  fetchWithPass,
  isEdgeChallenge,
  isPassChallenge,
  isPassRefusal,
  turnstileOptions,
} from '../../app/utils/api-pass';
import type {
  ApiGuardRequest,
  ApiSessionRequest,
} from '../../server/types/api-pass';

const SECRET = 'a'.repeat(64);
const NOW = Date.UTC(2026, 11, 8, 12);
const IP = '203.0.113.7';
const AGENT = 'Mozilla/5.0 (Macintosh) Chrome/143.0';
const HOSTS = ['mapcn-vue.geoql.in'];

describe('the API pass', () => {
  it('is <expiry>.<HMAC-SHA256> over the expiry, the address and the agent hash', async () => {
    const pass = await signPass(SECRET, NOW, IP, AGENT);
    const [expires, signature] = pass.split('.');
    expect(expires).toBe(String(NOW + 30 * 60 * 1000));
    // Node's own SHA-256 and HMAC, not the code under test.
    const hash = createHash('sha256').update(AGENT).digest('hex').slice(0, 16);
    expect(signature).toBe(
      createHmac('sha256', SECRET)
        .update(`api-pass:${expires}:${IP}:${hash}`)
        .digest('hex'),
    );
  });

  it('verifies when fresh; not when expired, tampered, missing or unsigned', async () => {
    const pass = await signPass(SECRET, NOW, IP, AGENT);
    expect(await verifyPass(SECRET, pass, NOW + 1000, IP, AGENT)).toBe(true);
    const lastMoment = NOW + API_PASS.seconds * 1000 - 1;
    expect(await verifyPass(SECRET, pass, lastMoment, IP, AGENT)).toBe(true);
    expect(await verifyPass(SECRET, pass, lastMoment + 1, IP, AGENT)).toBe(
      false,
    );
    expect(await verifyPass('b'.repeat(64), pass, NOW, IP, AGENT)).toBe(false);
    expect(await verifyPass(SECRET, undefined, NOW, IP, AGENT)).toBe(false);
    expect(await verifyPass(SECRET, '', NOW, IP, AGENT)).toBe(false);
    expect(await verifyPass('', pass, NOW, IP, AGENT)).toBe(false);
  });

  it('does not accept a later expiry on the same signature', async () => {
    const pass = await signPass(SECRET, NOW, IP, AGENT);
    const [expires, signature] = pass.split('.');
    const longer = `${Number(expires) + 86_400_000}.${signature}`;
    expect(await verifyPass(SECRET, longer, NOW, IP, AGENT)).toBe(false);
    expect(await verifyPass(SECRET, `${pass}.extra`, NOW, IP, AGENT)).toBe(
      false,
    );
    expect(await verifyPass(SECRET, `x${pass}`, NOW, IP, AGENT)).toBe(false);
  });

  it('does not accept an empty or a short signature', async () => {
    const future = NOW + 60_000;
    for (const forged of [
      `${future}.`,
      `${future}.ab`,
      `${future}`,
      '.',
      '.ab',
    ])
      expect(await verifyPass(SECRET, forged, NOW, IP, AGENT), forged).toBe(
        false,
      );
  });

  it('is bound to the /64 of an IPv6 address, not to the full address', async () => {
    // One subscriber holds a whole /64 and privacy addresses rotate inside it.
    const home = '2001:db8:1:2:aaaa:bbbb:cccc:dddd';
    const pass = await signPass(SECRET, NOW, home, AGENT);
    const [expires, signature] = pass.split('.');
    const hash = createHash('sha256').update(AGENT).digest('hex').slice(0, 16);
    expect(signature).toBe(
      createHmac('sha256', SECRET)
        .update(`api-pass:${expires}:2001:db8:1:2:${hash}`)
        .digest('hex'),
    );
    const rotated = '2001:db8:1:2:1111:2222:3333:4444';
    expect(await verifyPass(SECRET, pass, NOW, rotated, AGENT)).toBe(true);
    const neighbour = '2001:db8:1:3:aaaa:bbbb:cccc:dddd';
    expect(await verifyPass(SECRET, pass, NOW, neighbour, AGENT)).toBe(false);
  });

  it('lives in a __Host- cookie, which a sibling subdomain cannot set', () => {
    expect(API_PASS.cookie).toBe('__Host-api_pass');
    expect(API_PASS.cookieOptions).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 1800,
    });
  });

  it('works only from the address and the browser it was issued to', async () => {
    const pass = await signPass(SECRET, NOW, IP, AGENT);
    expect(await verifyPass(SECRET, pass, NOW, '203.0.113.8', AGENT)).toBe(
      false,
    );
    expect(await verifyPass(SECRET, pass, NOW, '', AGENT)).toBe(false);
    expect(await verifyPass(SECRET, pass, NOW, IP, 'curl/8.7.1')).toBe(false);
    expect(await verifyPass(SECRET, pass, NOW, IP, '')).toBe(false);
  });
});

describe('Turnstile verification', () => {
  const answer =
    (body: unknown): typeof fetch =>
    async () =>
      new Response(JSON.stringify(body));
  const good = {
    success: true,
    hostname: 'mapcn-vue.geoql.in',
    action: 'api-pass',
  };

  it('passes only on success for an expected hostname and the expected action', async () => {
    expect(await verifyTurnstile(answer(good), 's', 't', IP, HOSTS)).toBe(true);
    expect(
      await verifyTurnstile(
        answer({ ...good, hostname: 'evil.example' }),
        's',
        't',
        IP,
        HOSTS,
      ),
    ).toBe(false);
    expect(
      await verifyTurnstile(
        answer({ ...good, action: 'login' }),
        's',
        't',
        IP,
        HOSTS,
      ),
    ).toBe(false);
    expect(
      await verifyTurnstile(
        answer({ success: true, hostname: 'mapcn-vue.geoql.in' }),
        's',
        't',
        IP,
        HOSTS,
      ),
    ).toBe(false);
    expect(
      await verifyTurnstile(
        answer({ ...good, success: false }),
        's',
        't',
        IP,
        HOSTS,
      ),
    ).toBe(false);
  });

  it('accepts the answer of the documented test keys only where example.com is allowed', async () => {
    const testKeyAnswer = {
      success: true,
      hostname: 'example.com',
      metadata: { result_with_testing_key: true },
    };
    expect(
      await verifyTurnstile(answer(testKeyAnswer), 's', 't', IP, HOSTS),
    ).toBe(false);
    expect(
      await verifyTurnstile(answer(testKeyAnswer), 's', 't', IP, [
        'example.com',
      ]),
    ).toBe(true);
  });

  it('sends the secret, the token and the address to Siteverify', async () => {
    const calls: { url: string; body: FormData }[] = [];
    const spy: typeof fetch = async (input, init) => {
      calls.push({ url: String(input), body: init?.body as FormData });
      return new Response(JSON.stringify(good));
    };
    await verifyTurnstile(spy, 'the-secret', 'the-token', IP, HOSTS);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    );
    expect(calls[0]?.body.get('secret')).toBe('the-secret');
    expect(calls[0]?.body.get('response')).toBe('the-token');
    expect(calls[0]?.body.get('remoteip')).toBe(IP);
  });

  it('fails closed with no call when nothing is configured or the token is unusable', async () => {
    let called = 0;
    const counted: typeof fetch = async () => {
      called += 1;
      return new Response(JSON.stringify(good));
    };
    expect(await verifyTurnstile(counted, '', 't', IP, HOSTS)).toBe(false);
    expect(await verifyTurnstile(counted, 's', '', IP, HOSTS)).toBe(false);
    expect(
      await verifyTurnstile(counted, 's', 'x'.repeat(2049), IP, HOSTS),
    ).toBe(false);
    expect(await verifyTurnstile(counted, 's', 't', IP, [])).toBe(false);
    expect(called).toBe(0);
  });

  it('fails closed when Siteverify is down or answers something else', async () => {
    const down: typeof fetch = async () => {
      throw new Error('offline');
    };
    expect(await verifyTurnstile(down, 's', 't', IP, HOSTS)).toBe(false);
    const html: typeof fetch = async () => new Response('<html>');
    expect(await verifyTurnstile(html, 's', 't', IP, HOSTS)).toBe(false);
    expect(await verifyTurnstile(answer(null), 's', 't', IP, HOSTS)).toBe(
      false,
    );
  });
});

describe('guardedPath', () => {
  it('guards every API route and the demo assets', () => {
    for (const path of [
      '/api/valhalla',
      '/api/geocode',
      '/api/grrr/basins',
      '/api/grrr/1204',
      '/api/actransit/bus_locations',
      '/api/promap',
      '/api/new-route-nobody-listed',
      '/api/',
      '/api',
      '/api/valhalla/',
      '/api/session/extra',
      '/api/sessions',
      '/demo-assets/tiles/garhwal-himalaya.json',
      '/demo-assets',
    ])
      expect(guardedPath(path), path).toBe(true);
  });

  it('leaves the pass route, the icon route and the open surfaces alone', () => {
    for (const path of [
      '/api/session',
      '/api/_nuxt_icon/lucide.json',
      '/api/_nuxt_icon/simple-icons.json',
      '/',
      '/examples/defense-convoy',
      '/mcp',
      '/a2a',
      '/r/map.json',
      '/.well-known/api-catalog',
      '/llms.txt',
      '/sitemap.xml',
      '/apiary',
      '/demo-assets-old',
      '/_nuxt/entry.js',
    ])
      expect(guardedPath(path), path).toBe(false);
  });

  it('opens only the exact icon route, not a path that starts like it', () => {
    for (const path of [
      '/api/_nuxt_icon/../convoy-routes',
      '/api/_nuxt_icon/lucide.json/../../convoy-routes',
      '/api/_nuxt_icon/',
      '/api/_nuxt_icon/a/b.json',
      '/api/_nuxt_icon/lucide',
      '/api/_nuxt_icon/%2e%2e/convoy-routes',
      '/api/_nuxt_icon\\..\\convoy-routes',
      '/api/session/../convoy-routes',
      '/api/session;x',
      '/api/session/',
    ])
      expect(guardedPath(path), path).toBe(true);
  });
});

describe('isEdgeRequest', () => {
  it('is true once: for the first event of a request that Cloudflare handed over', () => {
    const seen = new WeakSet<object>();
    const edgeRequest = {
      url: 'https://mapcn-vue.geoql.in/api/%63onvoy-routes',
    };
    // The request itself, whatever its path looks like after decoding.
    expect(isEdgeRequest(seen, edgeRequest)).toBe(true);
    // A call that its handler makes in the same process carries the same
    // Cloudflare request.
    expect(isEdgeRequest(seen, edgeRequest)).toBe(false);
    expect(isEdgeRequest(seen, edgeRequest)).toBe(false);
    // The next request from the edge is a new object.
    expect(
      isEdgeRequest(seen, { url: 'https://mapcn-vue.geoql.in/api/valhalla' }),
    ).toBe(true);
  });

  it('is false with no Cloudflare request: nuxt dev, prerender, a server-side $fetch', () => {
    expect(isEdgeRequest(new WeakSet<object>(), undefined)).toBe(false);
  });
});

describe('isInnerCall', () => {
  it('is false for the request from the edge and true for the calls it makes inside', () => {
    const seen = new WeakSet<object>();
    const edgeRequest = { url: 'https://mapcn-vue.geoql.in/examples' };
    expect(isInnerCall(seen, edgeRequest)).toBe(false);
    expect(isInnerCall(seen, edgeRequest)).toBe(true);
    expect(isInnerCall(seen, edgeRequest)).toBe(true);
    expect(isInnerCall(seen, { url: 'https://mapcn-vue.geoql.in/' })).toBe(
      false,
    );
  });

  it('is never true for an event with no Cloudflare request', () => {
    const seen = new WeakSet<object>();
    expect(isInnerCall(seen, undefined)).toBe(false);
    expect(isInnerCall(seen, undefined)).toBe(false);
  });
});

describe('eventFromEdge', () => {
  it('on the Worker, only an event marked as a call from inside is let through', () => {
    expect(eventFromEdge(false, true)).toBe(false);
    expect(eventFromEdge(false, false)).toBe(true);
  });

  it('fails closed on the Worker when nothing marked the event', () => {
    // Also a call made inside the Worker with no Cloudflare context (an image
    // renderer that fetches a path it was given): it is not marked, so it
    // needs a pass like any request.
    expect(eventFromEdge(false, undefined)).toBe(true);
  });

  it('guards nothing in nuxt dev and while prerendering', () => {
    expect(eventFromEdge(true, undefined)).toBe(false);
    expect(eventFromEdge(true, false)).toBe(false);
  });
});

describe('apiGuardVerdict', () => {
  async function request(
    over: Partial<ApiGuardRequest> = {},
  ): Promise<ApiGuardRequest> {
    return {
      pathname: '/api/valhalla',
      fromEdge: true,
      secFetchSite: 'same-origin',
      pass: await signPass(SECRET, NOW, IP, AGENT),
      ip: IP,
      userAgent: AGENT,
      ...over,
    };
  }
  const allow = { limit: async () => ({ success: true }) };

  it('lets a browser with a pass through', async () => {
    expect(await apiGuardVerdict(await request(), SECRET, NOW, allow)).toEqual({
      ok: true,
    });
  });

  it('refuses a script that forges every header but has no pass', async () => {
    const forged = await request({ pass: undefined });
    expect(await apiGuardVerdict(forged, SECRET, NOW, allow)).toEqual({
      ok: false,
      status: 401,
      reason: 'challenge',
    });
  });

  it('refuses a pass copied to another address or another client', async () => {
    const moved = await request({ ip: '198.51.100.9' });
    expect((await apiGuardVerdict(moved, SECRET, NOW, allow)).ok).toBe(false);
    const curl = await request({ userAgent: 'curl/8.7.1' });
    expect((await apiGuardVerdict(curl, SECRET, NOW, allow)).ok).toBe(false);
  });

  it('refuses a request that is not a fetch of our own page, before the pass is read', async () => {
    for (const secFetchSite of ['cross-site', 'same-site', 'none', undefined])
      expect(
        await apiGuardVerdict(
          await request({ secFetchSite }),
          SECRET,
          NOW,
          allow,
        ),
      ).toEqual({ ok: false, status: 403, reason: 'origin' });
  });

  it('refuses when the secret is not configured', async () => {
    expect((await apiGuardVerdict(await request(), '', NOW, allow)).ok).toBe(
      false,
    );
  });

  it('counts only requests with a pass, by address, and refuses over the limit', async () => {
    const keys: string[] = [];
    const full = {
      limit: async ({ key }: { key: string }) => {
        keys.push(key);
        return { success: false };
      },
    };
    expect(await apiGuardVerdict(await request(), SECRET, NOW, full)).toEqual({
      ok: false,
      status: 429,
      reason: 'resting',
    });
    expect(keys).toEqual([IP]);
    await apiGuardVerdict(
      await request({ pass: undefined }),
      SECRET,
      NOW,
      full,
    );
    expect(keys).toEqual([IP]);
  });

  it('guards the demo assets with the same pass', async () => {
    const assets = await request({
      pathname: '/demo-assets/tiles/garhwal-himalaya.json',
      pass: undefined,
    });
    expect((await apiGuardVerdict(assets, SECRET, NOW, allow)).ok).toBe(false);
  });

  it('does not count demo assets: a map loads hundreds of tiles, and that proxy has its own limit', async () => {
    let counted = 0;
    const full = {
      limit: async () => {
        counted += 1;
        return { success: false };
      },
    };
    const tile = await request({
      pathname: '/demo-assets/tiles/garhwal-himalaya/10/724/421.png',
    });
    expect(await apiGuardVerdict(tile, SECRET, NOW, full)).toEqual({
      ok: true,
    });
    expect(await apiGuardVerdict(tile, SECRET, NOW, undefined)).toEqual({
      ok: true,
    });
    expect(counted).toBe(0);
  });

  it('refuses an API call when the limit binding is missing', async () => {
    expect(
      await apiGuardVerdict(await request(), SECRET, NOW, undefined),
    ).toEqual({ ok: false, status: 429, reason: 'resting' });
  });

  it('does not guard open paths or calls made in the same process', async () => {
    const open = await request({
      pathname: '/mcp',
      pass: undefined,
      secFetchSite: undefined,
    });
    expect(await apiGuardVerdict(open, SECRET, NOW, allow)).toEqual({
      ok: true,
    });
    const inProcess = await request({
      fromEdge: false,
      pass: undefined,
      secFetchSite: undefined,
    });
    expect(await apiGuardVerdict(inProcess, SECRET, NOW, allow)).toEqual({
      ok: true,
    });
  });

  it('guards a path that only looks different before it is decoded', async () => {
    // h3 decodes the path before the router reads it, so the guard gets the
    // decoded path too. The request is from the edge whatever its raw URL.
    const encoded = await request({
      pathname: '/api/convoy-routes',
      pass: undefined,
    });
    expect((await apiGuardVerdict(encoded, SECRET, NOW, allow)).ok).toBe(false);
  });
});

describe('apiSessionAnswer', () => {
  const config = {
    secret: SECRET,
    turnstileSecret: 'turnstile-secret',
    hostnames: 'mapcn-vue.geoql.in',
  };
  const browser: ApiSessionRequest = {
    token: 'a-token',
    ip: IP,
    userAgent: AGENT,
  };
  function siteverify(body: unknown) {
    const seen: string[] = [];
    const fetcher: typeof fetch = async (input) => {
      seen.push(String(input));
      return new Response(JSON.stringify(body));
    };
    return { fetcher, seen };
  }
  const accepted = {
    success: true,
    hostname: 'mapcn-vue.geoql.in',
    action: 'api-pass',
  };

  it('gives a pass that the guard accepts for the same visitor', async () => {
    const { fetcher } = siteverify(accepted);
    const answer = await apiSessionAnswer(browser, config, NOW, fetcher);
    expect(answer.ok).toBe(true);
    if (!answer.ok) return;
    expect(await verifyPass(SECRET, answer.pass, NOW + 1, IP, AGENT)).toBe(
      true,
    );
    expect(
      await verifyPass(SECRET, answer.pass, NOW + 1, '198.51.100.9', AGENT),
    ).toBe(false);
  });

  it('gives no pass when Turnstile does not confirm the token', async () => {
    const { fetcher } = siteverify({ success: false });
    expect(await apiSessionAnswer(browser, config, NOW, fetcher)).toEqual({
      ok: false,
      status: 401,
      reason: 'challenge',
    });
  });

  it('gives no pass with no secret, address or agent', async () => {
    const { fetcher } = siteverify(accepted);
    for (const request of [
      { ...browser, ip: '' },
      { ...browser, userAgent: '' },
    ])
      expect((await apiSessionAnswer(request, config, NOW, fetcher)).ok).toBe(
        false,
      );
    const unsigned = { ...config, secret: '' };
    expect((await apiSessionAnswer(browser, unsigned, NOW, fetcher)).ok).toBe(
      false,
    );
    const noTurnstile = { ...config, turnstileSecret: '' };
    expect(
      (await apiSessionAnswer(browser, noTurnstile, NOW, fetcher)).ok,
    ).toBe(false);
  });
});

describe('apiSessionGate', () => {
  const allow = { limit: async () => ({ success: true }) };
  const visitor = { secFetchSite: 'same-origin', ip: IP };

  it('lets a fetch of our own page through and counts it by address', async () => {
    const keys: string[] = [];
    const counting = {
      limit: async ({ key }: { key: string }) => {
        keys.push(key);
        return { success: true };
      },
    };
    expect(await apiSessionGate(visitor, counting)).toBeNull();
    expect(keys).toEqual([IP]);
  });

  it('refuses a script before it counts anything', async () => {
    let counted = 0;
    const counting = {
      limit: async () => {
        counted += 1;
        return { success: true };
      },
    };
    for (const secFetchSite of ['cross-site', 'same-site', 'none', undefined])
      expect(await apiSessionGate({ secFetchSite, ip: IP }, counting)).toEqual({
        ok: false,
        status: 403,
        reason: 'origin',
      });
    expect(counted).toBe(0);
  });

  it('refuses an address over the limit, a request with no address, and a missing limit binding', async () => {
    const resting = { ok: false, status: 429, reason: 'resting' };
    const full = { limit: async () => ({ success: false }) };
    expect(await apiSessionGate(visitor, full)).toEqual(resting);
    expect(await apiSessionGate(visitor, undefined)).toEqual(resting);
    expect(await apiSessionGate({ ...visitor, ip: '' }, allow)).toEqual(
      resting,
    );
  });
});

describe('sessionToken', () => {
  it('reads the token of a JSON body; anything else is null', () => {
    expect(sessionToken({ token: 'abc' })).toBe('abc');
    for (const body of [null, undefined, 'abc', 42, [], {}, { token: 42 }])
      expect(sessionToken(body)).toBeNull();
    expect(sessionToken({ token: '' })).toBeNull();
  });
});

describe('the page and the server agree', () => {
  it('on the Turnstile action', () => {
    expect(API_PASS_ACTION).toBe(API_PASS.action);
  });

  it('on the refusal that asks for the check', () => {
    // The body Nitro sends for createError({ statusCode: 401, data }).
    const refusal = {
      statusCode: 401,
      data: { error: true, statusCode: 401, data: { pass: 'challenge' } },
    };
    expect(isPassChallenge(refusal)).toBe(true);
    expect(isPassChallenge({ ...refusal, statusCode: 403 })).toBe(false);
    expect(
      isPassChallenge({
        statusCode: 401,
        data: { data: { pass: 'resting' } },
      }),
    ).toBe(false);
    expect(isPassChallenge({ statusCode: 401 })).toBe(false);
    expect(isPassChallenge(new Error('offline'))).toBe(false);
    expect(isPassChallenge(null)).toBe(false);
  });
});

describe('fetchWithPass', () => {
  const challenge = {
    statusCode: 401,
    data: { error: true, statusCode: 401, data: { pass: 'challenge' } },
  };
  function harness(held: boolean, renewed: boolean, answers: unknown[]) {
    const log: string[] = [];
    const call = async () => {
      log.push('call');
      const answer = answers.shift();
      if (answer instanceof Error || answer === challenge) throw answer;
      return answer;
    };
    const pass = {
      ensure: async () => {
        log.push('ensure');
        return held;
      },
      renew: async () => {
        log.push('renew');
        return renewed;
      },
    };
    return { log, call, pass };
  }

  it('gets the pass first, then calls once', async () => {
    const { log, call, pass } = harness(true, true, ['data']);
    expect(await fetchWithPass(call, pass)).toBe('data');
    expect(log).toEqual(['ensure', 'call']);
  });

  it('renews once and calls again when the guard asks for the check', async () => {
    const { log, call, pass } = harness(true, true, [challenge, 'data']);
    expect(await fetchWithPass(call, pass)).toBe('data');
    expect(log).toEqual(['ensure', 'call', 'renew', 'call']);
  });

  it('never renews twice for one call', async () => {
    const { log, call, pass } = harness(true, true, [challenge, challenge]);
    await expect(fetchWithPass(call, pass)).rejects.toBe(challenge);
    expect(log).toEqual(['ensure', 'call', 'renew', 'call']);
  });

  it('does not call again when the renewal fails', async () => {
    const { log, call, pass } = harness(true, false, [challenge, 'data']);
    await expect(fetchWithPass(call, pass)).rejects.toBe(challenge);
    expect(log).toEqual(['ensure', 'call', 'renew']);
  });

  it('does not renew when the first check already failed', async () => {
    const { log, call, pass } = harness(false, true, [challenge, 'data']);
    await expect(fetchWithPass(call, pass)).rejects.toBe(challenge);
    expect(log).toEqual(['ensure', 'call']);
  });

  it('renews once when the zone firewall asks for a challenge', async () => {
    // The firewall answers before the Worker runs: 403, an HTML page, and the
    // header `cf-mitigated: challenge`. A new Turnstile check gives the
    // browser a new clearance.
    const edge = {
      statusCode: 403,
      data: '<!DOCTYPE html><title>Just a moment...</title>',
      response: { headers: new Headers({ 'cf-mitigated': 'challenge' }) },
    };
    const log: string[] = [];
    const answers: unknown[] = [edge, 'data'];
    const call = async () => {
      log.push('call');
      const answer = answers.shift();
      if (answer === edge) throw answer;
      return answer;
    };
    const pass = {
      ensure: async () => (log.push('ensure'), true),
      renew: async () => (log.push('renew'), true),
    };
    expect(await fetchWithPass(call, pass)).toBe('data');
    expect(log).toEqual(['ensure', 'call', 'renew', 'call']);
  });

  it('does not renew for another error', async () => {
    const offline = new Error('offline');
    const { log, call, pass } = harness(true, true, [offline, 'data']);
    await expect(fetchWithPass(call, pass)).rejects.toBe(offline);
    expect(log).toEqual(['ensure', 'call']);
  });
});

describe('turnstileOptions', () => {
  it('asks for one check that Turnstile does not repeat by itself', () => {
    // The page removes the widget after the first answer. With the default
    // `retry: 'auto'` Turnstile resets that widget 8 seconds after a failed
    // check and throws "Nothing to reset found for provided container".
    const options = turnstileOptions('site-key', () => {});
    expect(options.retry).toBe('never');
    expect(options['refresh-expired']).toBe('never');
    expect(options.execution).toBe('execute');
    expect(options.sitekey).toBe('site-key');
    expect(options.action).toBe('api-pass');
    // `size` has no "invisible" value: the widget type decides that.
    expect('size' in options).toBe(false);
  });

  it('settles with the token, or with the failure and tells Turnstile it is handled', () => {
    const outcomes: unknown[] = [];
    const options = turnstileOptions('site-key', (o) => outcomes.push(o));
    options.callback('a-token');
    // A true answer tells Turnstile that the page handled the error.
    expect(options['error-callback']('110200')).toBe(true);
    options['timeout-callback']();
    options['unsupported-callback']();
    expect(outcomes).toEqual([
      { token: 'a-token' },
      { failure: 'challenge' },
      { failure: 'challenge' },
      { failure: 'challenge' },
    ]);
  });
});

describe('isEdgeChallenge', () => {
  const answer = (headers: Record<string, string>) => ({
    statusCode: 403,
    response: { headers: new Headers(headers) },
  });

  it('is the answer of the zone firewall that carries cf-mitigated: challenge', () => {
    expect(isEdgeChallenge(answer({ 'cf-mitigated': 'challenge' }))).toBe(true);
    expect(isEdgeChallenge(answer({ 'CF-Mitigated': 'challenge' }))).toBe(true);
  });

  it('is not a block of the firewall, a refusal of the guard or another error', () => {
    expect(isEdgeChallenge(answer({}))).toBe(false);
    expect(isEdgeChallenge(answer({ 'cf-mitigated': 'block' }))).toBe(false);
    expect(isEdgeChallenge({ statusCode: 403, data: { data: {} } })).toBe(
      false,
    );
    expect(isEdgeChallenge({ statusCode: 403, response: {} })).toBe(false);
    expect(isEdgeChallenge(new Error('offline'))).toBe(false);
    expect(isEdgeChallenge(null)).toBe(false);
  });
});

describe('isPassRefusal', () => {
  it('reads which refusal of the guard an error carries', () => {
    const refusal = (statusCode: number, pass: string) => ({
      statusCode,
      data: { error: true, statusCode, data: { pass } },
    });
    expect(isPassRefusal(refusal(403, 'origin'), 403, 'origin')).toBe(true);
    expect(isPassRefusal(refusal(401, 'origin'), 403, 'origin')).toBe(false);
    expect(isPassRefusal(refusal(403, 'challenge'), 403, 'origin')).toBe(false);
    // A 403 of another layer (a firewall page) is not the guard's refusal.
    expect(
      isPassRefusal({ statusCode: 403, data: '<html>' }, 403, 'origin'),
    ).toBe(false);
  });
});

describe('hostnameList', () => {
  it('splits and trims; an empty setting allows nothing', () => {
    expect(hostnameList('mapcn-vue.geoql.in')).toEqual(['mapcn-vue.geoql.in']);
    expect(hostnameList(' a.test , b.test,')).toEqual(['a.test', 'b.test']);
    expect(hostnameList('')).toEqual([]);
  });
});

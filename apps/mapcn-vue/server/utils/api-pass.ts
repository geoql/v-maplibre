import type {
  ApiGuardRequest,
  ApiGuardVerdict,
  ApiPassConfig,
  ApiRateLimiter,
  ApiRefusal,
  ApiSessionAnswer,
  ApiSessionRequest,
  ApiSessionVisitor,
} from '~~/server/types/api-pass';
import { ipRateKey } from './demo-assets';

/**
 * The rules of the API pass, as pure functions the routes and tests share.
 *
 * The routes under `/api` and `/demo-assets` exist for the example pages of
 * this site. A browser on one of those pages runs an invisible Turnstile
 * check, posts the token to `/api/session` and gets a short-lived signed pass
 * (an HttpOnly cookie). Every guarded request must carry that pass. A header
 * such as `Origin` or `Sec-Fetch-Site` is not the control: a script can send
 * any header. The pass is bound to the visitor's address (the /64 of an IPv6
 * address) and user agent.
 */

/** How long a pass lasts, in seconds. */
const PASS_SECONDS = 30 * 60;

export const API_PASS = {
  /**
   * The HttpOnly cookie that holds the pass. The `__Host-` prefix makes the
   * browser accept it only from this exact host, so another site under the
   * same domain cannot plant one.
   */
  cookie: '__Host-api_pass',
  cookieOptions: {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: PASS_SECONDS,
  },
  /** A readable marker with no secret: tells the page it has a pass. */
  readyCookie: 'api_ready',
  /** How long a pass lasts. */
  seconds: PASS_SECONDS,
  /** The Turnstile action a token must carry. */
  action: 'api-pass',
  /** The largest body `POST /api/session` reads, in bytes. */
  sessionBodyBytes: 4096,
} as const;

/** The HTTP reason phrase of each refusal. */
export const API_REFUSALS = {
  origin: 'Forbidden',
  challenge: 'Unauthorized',
  resting: 'Too Many Requests',
} as const;

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
/** Cloudflare's limit on the length of a Turnstile token. */
const TOKEN_MAX_LENGTH = 2048;
/** Hostname in the answer of Cloudflare's documented test keys; it carries no action. */
const TEST_KEY_HOSTNAME = 'example.com';

const OPEN_API_PATHS = ['/api/session'];
/** The icon route of `@nuxt/icon`, exactly: `/api/_nuxt_icon/<collection>.json`. */
const ICON_ROUTE = /^\/api\/_nuxt_icon\/[a-z0-9-]+\.json$/;
const API_ROOT = '/api';
/** The demo-assets proxy: guarded by the pass, limited by its own binding. */
const ASSETS_ROOT = '/demo-assets';
const GUARDED_ROOTS = [API_ROOT, ASSETS_ROOT];

const RESTING: ApiRefusal = { ok: false, status: 429, reason: 'resting' };

function under(root: string, pathname: string): boolean {
  return pathname === root || pathname.startsWith(`${root}/`);
}

function hex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function hmac(secret: string, text: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return hex(
    await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)),
  );
}

/** Compares two strings in time that does not depend on where they differ. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1)
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** The first 16 hex characters of SHA-256 of the user agent (its first 512 characters). */
async function agentHash(userAgent: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(userAgent.slice(0, 512)),
  );
  return hex(digest).slice(0, 16);
}

async function passSignature(
  secret: string,
  expires: string,
  ip: string,
  userAgent: string,
): Promise<string> {
  return hmac(
    secret,
    `api-pass:${expires}:${ipRateKey(ip)}:${await agentHash(userAgent)}`,
  );
}

/**
 * A pass that expires `API_PASS.seconds` from now, valid only for the address
 * and the user agent it is issued to: `<expiry ms>.<hmac>`. An IPv6 address
 * counts as its /64: one subscriber holds a whole /64, and privacy addresses
 * change inside it.
 */
export async function signPass(
  secret: string,
  nowMs: number,
  ip: string,
  userAgent: string,
): Promise<string> {
  const expires = String(nowMs + API_PASS.seconds * 1000);
  return `${expires}.${await passSignature(secret, expires, ip, userAgent)}`;
}

/** Whether a pass is genuine, not expired, and was issued to this address and agent. */
export async function verifyPass(
  secret: string,
  pass: string | undefined,
  nowMs: number,
  ip: string,
  userAgent: string,
): Promise<boolean> {
  if (pass === undefined || secret === '' || ip === '' || userAgent === '')
    return false;
  const [expires, signature, ...rest] = pass.split('.');
  if (expires === undefined || signature === undefined || rest.length > 0)
    return false;
  if (!/^\d{1,15}$/.test(expires) || Number(expires) <= nowMs) return false;
  return timingSafeEqual(
    await passSignature(secret, expires, ip, userAgent),
    signature,
  );
}

/**
 * Whether Turnstile accepted `token` for one of `hostnames` (Siteverify).
 * False on any doubt: no secret, no token, no answer, another hostname or
 * another action.
 */
export async function verifyTurnstile(
  fetcher: typeof fetch,
  secret: string,
  token: string,
  ip: string,
  hostnames: readonly string[],
): Promise<boolean> {
  if (secret === '' || token === '' || token.length > TOKEN_MAX_LENGTH)
    return false;
  if (hostnames.length === 0) return false;
  const body = new FormData();
  body.set('secret', secret);
  body.set('response', token);
  body.set('remoteip', ip);
  try {
    const response = await fetcher(SITEVERIFY, { method: 'POST', body });
    const result: unknown = await response.json();
    if (typeof result !== 'object' || result === null) return false;
    const hostname: unknown = Reflect.get(result, 'hostname');
    const action: unknown = Reflect.get(result, 'action');
    if (Reflect.get(result, 'success') !== true) return false;
    if (typeof hostname !== 'string' || !hostnames.includes(hostname))
      return false;
    return (
      action === API_PASS.action ||
      (action === undefined && hostname === TEST_KEY_HOSTNAME)
    );
  } catch {
    return false;
  }
}

/**
 * Whether a path needs a pass: all of `/api` and `/demo-assets`, minus the
 * open routes. `pathname` is the path as the router reads it (h3 decodes it:
 * `/api/%63onvoy-routes` arrives as `/api/convoy-routes`). An open route is
 * open only as its exact path, so a path that merely starts like one
 * (`/api/_nuxt_icon/../x`) stays guarded.
 */
export function guardedPath(pathname: string): boolean {
  if (!GUARDED_ROOTS.some((root) => under(root, pathname))) return false;
  return !OPEN_API_PATHS.includes(pathname) && !ICON_ROUTE.test(pathname);
}

/**
 * Whether this is the first event that carries `edgeRequest` (the Cloudflare
 * `Request` in `event.context.cloudflare`): true once, false after that.
 *
 * The request that Cloudflare hands to the Worker is the first event with its
 * `Request`. A call that a handler makes in the same process (a page that
 * reads the API while it renders) inherits the Cloudflare context, so it
 * carries the same object and comes later. The identity of the object
 * decides, not a path: a client controls how its path is written, but it
 * cannot make the Worker reuse a `Request`.
 */
export function isEdgeRequest(
  seen: WeakSet<object>,
  edgeRequest: object | undefined,
): boolean {
  if (edgeRequest === undefined || seen.has(edgeRequest)) return false;
  seen.add(edgeRequest);
  return true;
}

/**
 * The mark of server/plugins/api-pass-edge.ts for one event: true for a call
 * that a handler makes inside the Worker with the context of its request,
 * false for the request that Cloudflare handed over and for an event with no
 * Cloudflare request.
 */
export function isInnerCall(
  seen: WeakSet<object>,
  edgeRequest: object | undefined,
): boolean {
  return edgeRequest !== undefined && !isEdgeRequest(seen, edgeRequest);
}

/**
 * Whether the guard treats an event as a request from the edge. On the
 * Worker that is every event except one marked as a call from inside
 * (`innerCall`, see `isInnerCall`). An event with no mark needs a pass: a
 * missing mark refuses calls, it never opens the API. That includes a call
 * made inside the Worker with no Cloudflare context, because a client can
 * steer some of those (an image renderer that fetches a path it was given).
 * `local` is `nuxt dev` or the prerender build: no visitor reaches those.
 */
export function eventFromEdge(
  local: boolean,
  innerCall: boolean | undefined,
): boolean {
  return !local && innerCall !== true;
}

/**
 * The guard's answer for one request. A guarded request from the edge needs,
 * in this order: `Sec-Fetch-Site: same-origin` (a cheap bar, refused before
 * any signature work), a valid pass, and room under the per-address limit.
 * The demo assets are not counted here: a map loads hundreds of tiles, and
 * that proxy has its own limit on the requests that reach upstream. A missing
 * limit binding refuses the API call: a limit that is off must not go unseen.
 */
export async function apiGuardVerdict(
  request: ApiGuardRequest,
  secret: string,
  nowMs: number,
  limiter: ApiRateLimiter | undefined,
): Promise<ApiGuardVerdict> {
  if (!request.fromEdge || !guardedPath(request.pathname)) return { ok: true };
  if (request.secFetchSite !== 'same-origin')
    return { ok: false, status: 403, reason: 'origin' };
  const genuine = await verifyPass(
    secret,
    request.pass,
    nowMs,
    request.ip,
    request.userAgent,
  );
  if (!genuine) return { ok: false, status: 401, reason: 'challenge' };
  if (under(ASSETS_ROOT, request.pathname)) return { ok: true };
  if (limiter === undefined) return RESTING;
  const { success } = await limiter.limit({ key: ipRateKey(request.ip) });
  return success ? { ok: true } : RESTING;
}

/** The hostnames of a comma-separated setting, trimmed, without empty entries. */
export function hostnameList(setting: string): string[] {
  return setting
    .split(',')
    .map((hostname) => hostname.trim())
    .filter((hostname) => hostname !== '');
}

/** The `token` of a `POST /api/session` body, or null when it has none. */
export function sessionToken(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) return null;
  const token: unknown = Reflect.get(body, 'token');
  return typeof token === 'string' && token !== '' ? token : null;
}

/**
 * The first checks of `POST /api/session`, before the body is read: null to
 * go on, else the refusal. A request that is not a fetch of our own page gets
 * 403. An address that buys passes too fast gets 429, and so does a request
 * with no address or a Worker with no limit binding.
 */
export async function apiSessionGate(
  visitor: ApiSessionVisitor,
  limiter: ApiRateLimiter | undefined,
): Promise<ApiRefusal | null> {
  if (visitor.secFetchSite !== 'same-origin')
    return { ok: false, status: 403, reason: 'origin' };
  if (limiter === undefined || visitor.ip === '') return RESTING;
  const { success } = await limiter.limit({ key: ipRateKey(visitor.ip) });
  return success ? null : RESTING;
}

/**
 * Turnstile token in, pass out, after `apiSessionGate`. Anything Turnstile
 * does not confirm gets no pass (401).
 */
export async function apiSessionAnswer(
  request: ApiSessionRequest,
  config: ApiPassConfig,
  nowMs: number,
  fetcher: typeof fetch,
): Promise<ApiSessionAnswer> {
  const refused: ApiSessionAnswer = {
    ok: false,
    status: 401,
    reason: 'challenge',
  };
  if (config.secret === '' || request.ip === '' || request.userAgent === '')
    return refused;
  const confirmed = await verifyTurnstile(
    fetcher,
    config.turnstileSecret,
    request.token,
    request.ip,
    hostnameList(config.hostnames),
  );
  if (!confirmed) return refused;
  return {
    ok: true,
    pass: await signPass(config.secret, nowMs, request.ip, request.userAgent),
  };
}

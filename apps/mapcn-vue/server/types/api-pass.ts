/** The parts of a request the API guard reads. */
export interface ApiGuardRequest {
  /** Path of this event as the router reads it (decoded), without the query string. */
  pathname: string;
  /** Whether this event is the request that Cloudflare handed to the Worker. */
  fromEdge: boolean;
  /** `Sec-Fetch-Site` as the client sent it. */
  secFetchSite: string | undefined;
  /** The pass cookie. */
  pass: string | undefined;
  /** Visitor address (`CF-Connecting-IP`). */
  ip: string;
  userAgent: string;
}

/** Why the guard or the pass route refuses a request. */
export type ApiRefusal =
  | { ok: false; status: 403; reason: 'origin' }
  | { ok: false; status: 401; reason: 'challenge' }
  | { ok: false; status: 429; reason: 'resting' };

/** The answer of the API guard for one request. */
export type ApiGuardVerdict = { ok: true } | ApiRefusal;

/** The part of a Workers rate-limit binding the guard uses. */
export interface ApiRateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** Server-only settings of the API pass (runtimeConfig.apiPass). */
export interface ApiPassConfig {
  /** Signs the pass (NUXT_API_PASS_SECRET). */
  secret: string;
  /** Turnstile secret key of the widget (NUXT_API_PASS_TURNSTILE_SECRET). */
  turnstileSecret: string;
  /** Hostnames a Turnstile token may come from, comma-separated. */
  hostnames: string;
}

/** The validated body of `POST /api/session`. */
export interface ApiSessionBody {
  /** Token of the Turnstile check. */
  token: string;
}

/** What `POST /api/session` reads before the body. */
export interface ApiSessionVisitor {
  /** `Sec-Fetch-Site` as the client sent it. */
  secFetchSite: string | undefined;
  /** Visitor address (`CF-Connecting-IP`). */
  ip: string;
}

/** What `POST /api/session` needs to issue a pass. */
export interface ApiSessionRequest {
  token: string;
  ip: string;
  userAgent: string;
}

/** A new pass, or why there is none. */
export type ApiSessionAnswer = { ok: true; pass: string } | ApiRefusal;

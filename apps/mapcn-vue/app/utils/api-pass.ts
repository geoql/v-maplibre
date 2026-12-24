// The browser side of the API pass (server/utils/api-pass.ts). The routes
// under /api and /demo-assets answer only a browser that holds a pass. Before
// the first call of a visit an invisible Turnstile check buys a 30-minute pass
// (an HttpOnly cookie; the readable `api_ready` cookie tells the page it has
// one). A 401 "challenge" (the pass expired, or the visitor's address
// changed) runs the check once more, and so does a challenge of the zone
// firewall that stands before the Worker.

import type {
  ApiPassFailure,
  ApiPassKeeper,
  TurnstileApi,
  TurnstileOptions,
  TurnstileOutcome,
  VisiblePage,
} from '~/types/api-pass';

const TURNSTILE_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const READY_COOKIE = 'api_ready=1';

/** The Turnstile action of the pass; the server accepts no other. */
export const API_PASS_ACTION = 'api-pass';

/** When a page that stays open gets a new pass: 5 minutes before the 30 are over. */
export const API_PASS_RENEW_MS = 25 * 60 * 1000;

/** How long the check may take (script load and challenge together). */
export const API_PASS_WAIT_MS = 8000;

let script: Promise<TurnstileApi | null> | null = null;
let buying: Promise<ApiPassFailure | null> | null = null;

function loadTurnstile(): Promise<TurnstileApi | null> {
  script ??= new Promise((resolve) => {
    if (window.turnstile) return resolve(window.turnstile);
    const tag = document.createElement('script');
    tag.src = TURNSTILE_SRC;
    tag.async = true;
    tag.onload = () => resolve(window.turnstile ?? null);
    tag.onerror = () => {
      script = null;
      resolve(null);
    };
    document.head.append(tag);
  });
  return script;
}

/**
 * The options of the one check. The widget is of the Invisible type (set
 * where the widget is made), so it shows nothing; `size` has no "invisible"
 * value. Turnstile must not repeat the check by itself: the page removes the
 * widget after the first answer, and a retry on a removed widget throws
 * "Nothing to reset found for provided container". The next API call runs a
 * new check.
 */
export function turnstileOptions(
  siteKey: string,
  settle: (outcome: TurnstileOutcome) => void,
): TurnstileOptions {
  const failed = (): boolean => {
    settle({ failure: 'challenge' });
    return true;
  };
  return {
    sitekey: siteKey,
    action: API_PASS_ACTION,
    execution: 'execute',
    retry: 'never',
    'refresh-expired': 'never',
    'response-field': false,
    callback: (token) => settle({ token }),
    'error-callback': failed,
    'timeout-callback': failed,
    'unsupported-callback': failed,
  };
}

/**
 * One invisible Turnstile check. It gives up after `waitMs`: a blocked or
 * stalled challenge must not leave a page waiting with no answer.
 */
export async function turnstileAttempt(
  siteKey: string,
  waitMs = API_PASS_WAIT_MS,
): Promise<TurnstileOutcome> {
  const started = Date.now();
  const slow = Symbol('slow');
  const api = await Promise.race([
    loadTurnstile(),
    new Promise<typeof slow>((resolve) =>
      setTimeout(() => resolve(slow), waitMs),
    ),
  ]);
  if (api === slow) return { failure: 'timeout' };
  if (api === null || siteKey === '') return { failure: 'blocked' };
  return new Promise((resolve) => {
    const host = document.createElement('div');
    host.hidden = true;
    document.body.append(host);
    let widget = '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    const done = (outcome: TurnstileOutcome) => {
      clearTimeout(timer);
      if (widget !== '') api.remove(widget);
      host.remove();
      resolve(outcome);
    };
    timer = setTimeout(
      () => done({ failure: 'timeout' }),
      Math.max(0, waitMs - (Date.now() - started)),
    );
    try {
      widget = api.render(host, turnstileOptions(siteKey, done));
      api.execute(widget);
    } catch {
      // Turnstile throws on a browser it does not support.
      done({ failure: 'challenge' });
    }
  });
}

/** Whether the page holds the marker of a pass. */
export function hasApiPass(): boolean {
  return document.cookie.split('; ').includes(READY_COOKIE);
}

/** Resolves at once on a visible page, else when the page becomes visible. */
function whenVisible(page: VisiblePage): Promise<void> {
  if (page.visibilityState !== 'hidden') return Promise.resolve();
  return new Promise((resolve) => {
    const seen = () => {
      if (page.visibilityState === 'hidden') return;
      page.removeEventListener('visibilitychange', seen);
      resolve();
    };
    page.addEventListener('visibilitychange', seen);
  });
}

/**
 * The invisible check does not finish in a background tab: it starts when the
 * page is visible, and a check that failed while the page was hidden runs
 * again.
 */
export async function checkWhenVisible(
  attempt: () => Promise<TurnstileOutcome>,
  page: VisiblePage = document,
): Promise<TurnstileOutcome> {
  await whenVisible(page);
  let hidden = false;
  const watch = () => {
    hidden ||= page.visibilityState === 'hidden';
  };
  page.addEventListener('visibilitychange', watch);
  const outcome = await attempt();
  page.removeEventListener('visibilitychange', watch);
  return 'failure' in outcome && hidden
    ? checkWhenVisible(attempt, page)
    : outcome;
}

/** Buys a pass: null when it is in hand, else why not. */
async function buyPass(siteKey: string): Promise<ApiPassFailure | null> {
  const outcome = await checkWhenVisible(() => turnstileAttempt(siteKey));
  if ('failure' in outcome) return outcome.failure;
  const response = await $fetch
    .raw('/api/session', {
      method: 'POST',
      body: { token: outcome.token },
      ignoreResponseError: true,
    })
    .catch(() => null);
  if (response === null) return 'network';
  if (response.status === 429) return 'resting';
  if (!response.ok) return 'rejected';
  // A browser that keeps no cookie would be refused on every call.
  return hasApiPass() ? null : 'cookies';
}

/**
 * Buys a pass, one purchase at a time: calls that arrive while a check runs
 * share its outcome.
 */
export function buyApiPass(siteKey: string): Promise<ApiPassFailure | null> {
  buying ??= buyPass(siteKey).finally(() => {
    buying = null;
  });
  return buying;
}

/**
 * Whether a failed `$fetch` is a refusal of the guard: the status, and error
 * data that says `{ pass: <reason> }`. A 403 of another layer (a firewall
 * page) is not one.
 */
export function isPassRefusal(
  error: unknown,
  status: number,
  reason: string,
): boolean {
  if (typeof error !== 'object' || error === null) return false;
  if (Reflect.get(error, 'statusCode') !== status) return false;
  const body: unknown = Reflect.get(error, 'data');
  if (typeof body !== 'object' || body === null) return false;
  const data: unknown = Reflect.get(body, 'data');
  return (
    typeof data === 'object' &&
    data !== null &&
    Reflect.get(data, 'pass') === reason
  );
}

/** Whether a failed `$fetch` is the guard asking for the Turnstile check. */
export function isPassChallenge(error: unknown): boolean {
  return isPassRefusal(error, 401, 'challenge');
}

/**
 * Whether a failed `$fetch` is the zone firewall asking for a challenge. The
 * firewall stands before the Worker and lets a browser through that holds a
 * clearance, which the Turnstile check gives. Its answer is a 403 with the
 * header `cf-mitigated: challenge`.
 */
export function isEdgeChallenge(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const response: unknown = Reflect.get(error, 'response');
  if (typeof response !== 'object' || response === null) return false;
  const headers: unknown = Reflect.get(response, 'headers');
  return (
    headers instanceof Headers && headers.get('cf-mitigated') === 'challenge'
  );
}

/**
 * Runs `call` with a pass: gets the pass first, and when the guard or the
 * zone firewall asks for the check (the pass or the clearance expired, or the
 * visitor's address changed) runs it again and calls once more. One renewal
 * for each call, never a loop.
 */
export async function fetchWithPass<T>(
  call: () => Promise<T>,
  pass: ApiPassKeeper,
): Promise<T> {
  const held = await pass.ensure();
  try {
    return await call();
  } catch (error) {
    const asked = isPassChallenge(error) || isEdgeChallenge(error);
    if (!held || !asked || !(await pass.renew())) throw error;
    return call();
  }
}

/**
 * Whether calls from here get a pass first. Only a browser can run the check,
 * and the guard refuses a call that the server makes while it renders a page,
 * so a page reads the API after it mounts. `nuxt dev` has no guard.
 */
export function apiPassRequired(): boolean {
  return import.meta.client && !import.meta.dev;
}

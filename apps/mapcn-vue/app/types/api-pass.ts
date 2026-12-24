/** The options of the one Turnstile check the API pass runs. */
export interface TurnstileOptions {
  sitekey: string;
  action: string;
  execution: 'execute';
  retry: 'never';
  'refresh-expired': 'never';
  'response-field': false;
  callback: (token: string) => void;
  /** A true answer tells Turnstile that the page handled the error. */
  'error-callback': (code?: string) => boolean;
  'timeout-callback': () => void;
  'unsupported-callback': () => void;
}

/** The part of Cloudflare's Turnstile browser API the API pass uses. */
export interface TurnstileApi {
  render(container: HTMLElement, options: TurnstileOptions): string;
  execute(widget: string): void;
  remove(widget: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Why a Turnstile check gave no token. */
export type TurnstileFailure = 'blocked' | 'timeout' | 'challenge';

/** A Turnstile token, or the reason there is none. */
export type TurnstileOutcome =
  | { token: string }
  | { failure: TurnstileFailure };

/**
 * Why a visit has no API pass. `resting` is the per-address limit of
 * `/api/session`, not a failure of the browser. `origin` is a browser that
 * does not send `Sec-Fetch-Site`, which the guard needs.
 */
export type ApiPassFailure =
  | TurnstileFailure
  | 'origin'
  | 'rejected'
  | 'network'
  | 'cookies'
  | 'resting';

/**
 * Where the "Live data is off" notice sits. `bar` runs edge to edge above a
 * map (an example page); `card` is a bordered box in a page's column.
 */
export type ApiPassNoticeVariant = 'bar' | 'card';

/** Props of `components/examples/api-pass/Notice.vue`. */
export interface ApiPassNoticeProps {
  variant?: ApiPassNoticeVariant;
}

/** How `fetchWithPass` gets a pass and gets a new one; each says whether it has one. */
export interface ApiPassKeeper {
  ensure(): Promise<boolean>;
  renew(): Promise<boolean>;
}

/** Request options of `apiFetch`: those of `$fetch`. */
export type ApiFetchOptions = Parameters<typeof $fetch>[1];

/** What the check reads of the page to know whether it can run. */
export type VisiblePage = Pick<
  Document,
  'visibilityState' | 'addEventListener' | 'removeEventListener'
>;

/** The part of Cloudflare's Turnstile browser API the API pass uses. */
export interface TurnstileApi {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      execution: 'execute';
      'response-field': false;
      callback: (token: string) => void;
      'error-callback': () => void;
      'timeout-callback': () => void;
    },
  ): string;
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

/** How `fetchWithPass` gets a pass and gets a new one; each says whether it has one. */
export interface ApiPassKeeper {
  ensure(): Promise<boolean>;
  renew(): Promise<boolean>;
}

/** Request options of `apiFetch`: those of `$fetch`. */
export type ApiFetchOptions = Parameters<typeof $fetch>[1];

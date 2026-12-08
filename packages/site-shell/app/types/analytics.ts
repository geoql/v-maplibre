/** The `plausible.init()` options this site sets. */
export interface PlausibleInitOptions {
  autoCapturePageviews?: boolean;
  captureOnLocalhost?: boolean;
}

// Shape of the Plausible `pa-*.js` global: callable, plus the loader's
// bookkeeping — q (pre-load queue), o (init options the loader boots from), init.
export interface PlausibleFn {
  (...args: unknown[]): void;
  q: unknown[];
  o?: PlausibleInitOptions;
  init: (options: PlausibleInitOptions) => void;
}

/** GA4 handle provided as `$ga` by plugins/google-analytics.client.ts. */
export interface GtagHandle {
  gtag: (
    command: 'event',
    eventName: string,
    eventParams?: Record<string, unknown>,
  ) => void;
}

/** Plausible handle provided as `$plausible` by plugins/plausible.client.ts. */
export interface PlausibleHandle {
  plausible: (...args: unknown[]) => void;
}

/** The part of the OpenPanel client (`$openpanel`) that analytics uses. */
export interface OpenPanelHandle {
  track: (name: string, properties?: Record<string, unknown>) => unknown;
}

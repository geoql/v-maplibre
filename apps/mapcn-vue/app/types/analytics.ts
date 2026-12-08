import type { GtagHandle, PlausibleHandle } from '#shell/types/analytics';

/**
 * Funnel events sent to every tracker (Plausible, OpenPanel, GA4).
 * A closed union: new events are added here first, never passed as free strings.
 */
export type AnalyticsEvent =
  | 'install_command_copied'
  | 'example_code_copied'
  | 'example_viewed'
  | 'docs_page_viewed'
  | 'outbound_click';

export type InstallCopyLocation = 'hero' | 'component_install';

export type PackageManagerId = 'npm' | 'pnpm' | 'yarn' | 'bun';

export type OutboundTarget = 'github' | 'npm';

/** Props each event carries. `track()` takes the props of its event only. */
export interface AnalyticsEventProps {
  install_command_copied: {
    location: InstallCopyLocation;
    registry: string;
    packageManager: PackageManagerId;
  };
  example_code_copied: { slug: string };
  example_viewed: { slug: string };
  docs_page_viewed: { slug: string };
  outbound_click: { target: OutboundTarget; href: string; location: string };
}

// Nuxt's inferred plugin injections do not reach `useNuxtApp()` in this app
// (`$ga` resolves to `unknown`), so the tracker handles are declared here,
// the same way @openpanel/nuxt declares `$openpanel`.
declare module '#app' {
  interface NuxtApp {
    $ga: GtagHandle | null;
    $plausible: PlausibleHandle | null;
  }
}

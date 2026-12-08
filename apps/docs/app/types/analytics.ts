import type { GtagHandle, PlausibleHandle } from '#shell/types/analytics';

/**
 * Funnel events sent to every tracker (Plausible, OpenPanel, GA4).
 * A closed union: new events are added here first, never passed as free strings.
 */
export type AnalyticsEvent =
  | 'install_command_copied'
  | 'code_copied'
  | 'component_viewed'
  | 'outbound_click';

export type PackageManagerId = 'npm' | 'pnpm' | 'yarn' | 'bun';

/** Docs sections that document components (content/2–4.*). */
export type ComponentSection = 'components' | 'layers' | 'controls';

export type OutboundTarget = 'github' | 'npm';

/** Props each event carries. `track()` takes the props of its event only. */
export interface AnalyticsEventProps {
  install_command_copied: {
    packageManager: PackageManagerId;
    packages: string;
    page: string;
  };
  code_copied: { language: string; page: string };
  component_viewed: { section: ComponentSection; slug: string };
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

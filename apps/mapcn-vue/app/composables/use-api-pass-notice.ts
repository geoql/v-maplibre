import type { MaybeRefOrGetter } from 'vue';
import type { ApiPassFailure, ApiPassNoticeVariant } from '~/types/api-pass';

/** What the visitor reads for each reason the pass is missing. */
const MESSAGES: Record<ApiPassFailure, string> = {
  blocked:
    'Your browser blocked the security check. Allow challenges.cloudflare.com, then reload.',
  origin:
    'This browser cannot run the live demo. Use a current browser, then reload.',
  timeout: 'The security check took too long. Reload to try again.',
  challenge: 'We could not check this browser. Reload to try again.',
  rejected: 'We could not check this browser. Reload to try again.',
  network: 'We could not reach the server. Check your connection, then reload.',
  cookies: 'This demo needs cookies. Allow cookies for this site, then reload.',
  resting: 'Too many checks from your network. Wait one minute, then reload.',
};

/**
 * The box of each variant. The bar keeps clear of the floating toolbar that
 * lies over its left end (md); the card sits in a page's column, which starts
 * below the toolbar, and brings its own gap to what follows.
 */
const FRAMES: Record<ApiPassNoticeVariant, string> = {
  bar: 'flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border bg-background px-3 py-2.5 md:flex-nowrap md:justify-start md:pl-44 lg:pl-3',
  card: 'mb-6 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-border bg-card px-4 py-3 md:flex-nowrap md:justify-start',
};

/**
 * The "Live data is off" notice: `visible` only after a page asked for live
 * data and the check failed, `message` says why, `frame` is the box classes
 * of the variant, `reload` starts over.
 */
export function useApiPassNotice(
  variant: MaybeRefOrGetter<ApiPassNoticeVariant> = 'bar',
) {
  const failure = useApiPassFailure();

  const frame = computed(() => FRAMES[toValue(variant)]);

  const visible = computed(() => failure.value !== null);

  const message = computed(() =>
    failure.value === null ? '' : MESSAGES[failure.value],
  );

  // A fresh start: the saved state would bring the same failure back.
  function reload(): void {
    reloadNuxtApp({ persistState: false });
  }

  return { visible, message, frame, reload };
}

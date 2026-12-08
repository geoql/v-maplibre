import type { ApiPassFailure } from '~/types/api-pass';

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
 * The "Live data is off" notice: `visible` only after a page asked for live
 * data and the check failed, `message` says why, `reload` starts over.
 */
export function useApiPassNotice() {
  const failure = useApiPassFailure();

  const visible = computed(() => failure.value !== null);

  const message = computed(() =>
    failure.value === null ? '' : MESSAGES[failure.value],
  );

  // A fresh start: the saved state would bring the same failure back.
  function reload(): void {
    reloadNuxtApp({ persistState: false });
  }

  return { visible, message, reload };
}

import type { ApiFetchOptions } from '~/types/api-pass';

async function settlePass(renew: boolean): Promise<boolean> {
  if (!apiPassRequired()) return true;
  const failure = useApiPassFailure();
  if (!renew && hasApiPass()) {
    failure.value = null;
    return true;
  }
  failure.value = await buyApiPass(useRuntimeConfig().public.turnstileSiteKey);
  return failure.value === null;
}

/**
 * Makes sure this visit has an API pass (server/utils/api-pass.ts). Call it
 * before code that fetches `/api` or `/demo-assets` by itself (a map source,
 * a tile loader); `apiFetch` calls it for you. True when the pass is in hand.
 */
export function ensureApiPass(): Promise<boolean> {
  return settlePass(false);
}

/** Buys a new pass even when the page thinks it has one. */
export function renewApiPass(): Promise<boolean> {
  return settlePass(true);
}

/**
 * `$fetch` for this site's own API. It makes sure the visit has a pass, and
 * when the guard asks for the check (the pass expired, or the visitor's
 * address changed) it renews the pass once and calls again. Use it for every
 * call to `/api/**`; a plain `$fetch` there gets a 401 in production.
 */
export async function apiFetch<T>(
  request: string,
  options?: ApiFetchOptions,
): Promise<T> {
  if (!apiPassRequired()) return $fetch<T>(request, options);
  const failure = useApiPassFailure();
  try {
    return await fetchWithPass(() => $fetch<T>(request, options), {
      ensure: ensureApiPass,
      renew: renewApiPass,
    });
  } catch (error) {
    // A browser that sends no `Sec-Fetch-Site` never gets data: say so.
    if (isPassRefusal(error, 403, 'origin')) failure.value = 'origin';
    throw error;
  }
}

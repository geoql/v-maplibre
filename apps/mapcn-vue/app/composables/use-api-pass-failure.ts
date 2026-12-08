import type { ApiPassFailure } from '~/types/api-pass';

/** Why this visit has no API pass; null while it has one or has not asked. */
export function useApiPassFailure() {
  return useState<ApiPassFailure | null>('api-pass-failure', () => null);
}

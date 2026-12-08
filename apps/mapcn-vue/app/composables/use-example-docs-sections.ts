import { useClipboard } from '@vueuse/core';
import { slugAfter } from '~/utils/analytics-funnel';

/** The v-maplibre API reference lives on the docs site. */
export const DOCS_URL = 'https://v-maplibre.geoql.in';

/** Copy state and handler for the Usage code block. */
export function useExampleDocsSections(code: () => string) {
  const { copy, copied } = useClipboard();
  const route = useRoute();
  const { track } = useAnalytics();

  function copyCode() {
    copy(code());
    track('example_code_copied', {
      slug: slugAfter(route.path, '/examples/') ?? route.path,
    });
  }

  return { copied, copyCode };
}

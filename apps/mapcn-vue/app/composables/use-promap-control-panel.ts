import type { PromapSearchResult } from '~/types/promap';

/** Search box of `examples/promap/ControlPanel.vue`. */
export function usePromapControlPanel(
  onSearch: (query: string) => void,
  onSelectResult: (result: PromapSearchResult) => void,
) {
  const searchInput = ref('');

  const debouncedSearch = useDebounceFn((query: string) => {
    onSearch(query);
  }, 200);

  function handleSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    searchInput.value = value;
    debouncedSearch(value);
  }

  function handleSelectResult(result: PromapSearchResult): void {
    searchInput.value = '';
    onSearch('');
    onSelectResult(result);
  }

  return { searchInput, handleSearchInput, handleSelectResult };
}

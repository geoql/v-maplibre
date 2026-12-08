/**
 * Search-box state of `examples/weather/ControlPanel.vue`: the query, the
 * focus flag and the debounced `search` event.
 */
export function useWeatherControlPanel(
  emit: (event: 'search', query: string) => void,
) {
  const searchQuery = ref('');
  const isSearchFocused = ref(false);

  const debouncedSearch = useDebounceFn((query: string) => {
    emit('search', query);
  }, 300);

  function handleInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    searchQuery.value = value;
    debouncedSearch(value);
  }

  function setSearchQuery(value: string): void {
    searchQuery.value = value;
  }

  function setSearchFocused(value: boolean): void {
    isSearchFocused.value = value;
  }

  return {
    searchQuery,
    isSearchFocused,
    handleInput,
    setSearchQuery,
    setSearchFocused,
  };
}

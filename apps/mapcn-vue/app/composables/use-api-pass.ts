/**
 * The API pass of a page whose libraries fetch `/demo-assets` by themselves:
 * `ready` turns true once the visit has a pass, so mount the map when it is
 * true. `failure` is why the visit has none; `attempt` asks again. Those
 * libraries cannot ask for a new pass, so the page gets one before the old
 * one ends for as long as it stays open.
 */
export function useApiPass() {
  const failure = useApiPassFailure();
  const ready = ref(false);

  async function attempt(): Promise<void> {
    ready.value =
      failure.value === null ? await ensureApiPass() : await renewApiPass();
  }

  async function renew(): Promise<void> {
    if (ready.value) await renewApiPass();
  }

  onMounted(attempt);
  useIntervalFn(renew, API_PASS_RENEW_MS);
  return { ready, failure, attempt };
}

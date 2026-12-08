import { useClipboard } from '@vueuse/core';

const INSTALL_COMMAND =
  'npx shadcn-vue@latest add https://mapcn-vue.geoql.in/r/map';

/** Release info and install-copy state of the home page hero. */
export function useHomePage() {
  const { library } = useRuntimeConfig().public;

  const releasedAtTitle = computed(() =>
    new Intl.DateTimeFormat('en-US', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(library.releasedAt)),
  );

  const { copy, copied } = useClipboard({ source: INSTALL_COMMAND });
  const { track } = useAnalytics();

  function copyInstallCommand() {
    copy();
    track('install_command_copied', {
      location: 'hero',
      registry: 'map',
      packageManager: 'npm',
    });
  }

  const introProps = computed(() => ({
    version: library.version,
    releasedAt: library.releasedAt,
    releasedAtTitle: releasedAtTitle.value,
    copied: copied.value,
  }));

  const introHandlers = { copy: copyInstallCommand };

  return { introProps, introHandlers };
}

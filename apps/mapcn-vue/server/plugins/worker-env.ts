import { definePlugin } from 'nitro';
import { lendWorkerEnv } from '~~/server/utils/worker';

/**
 * Nuxt Content reads its tables with a plain `$fetch` while a page renders, and
 * the route that answers needs the ASSETS binding to fill them from the content
 * dump. Without this plugin that request has no bindings, the tables stay empty
 * and `/docs/*` answers 404.
 */
export default definePlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    lendWorkerEnv(event);
  });
});

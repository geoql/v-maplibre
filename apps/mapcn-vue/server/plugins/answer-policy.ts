import { definePlugin } from 'nitro';

/** Built-in viewers of a browser (an image, a text) use inline styles. */
const POLICY =
  "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'";

/**
 * Gives a Content-Security-Policy to each answer of the Worker that has none:
 * JSON, Markdown, share images, refusals. nuxt-security writes one for pages
 * only, and `public/_headers` covers static files only.
 */
export default definePlugin((nitroApp) => {
  nitroApp.hooks.hook('response', ({ headers }) => {
    if (!headers.has('content-security-policy'))
      headers.set('content-security-policy', POLICY);
  });
});

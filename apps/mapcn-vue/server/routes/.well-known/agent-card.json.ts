import { defineEventHandler, type RequestEvent } from 'nuxt/server';

export default defineEventHandler((event: RequestEvent) => {
  event.res.headers.set('content-type', 'application/json');
  event.res.headers.set('cache-control', 'public, max-age=3600');
  event.res.headers.set('etag', `"a2a-${A2A_AGENT_CARD.version}"`);
  return A2A_AGENT_CARD;
});

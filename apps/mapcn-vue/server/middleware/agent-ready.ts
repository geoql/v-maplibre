import {
  defineEventHandler,
  getRequestHeader,
  getRequestURL,
  serverFetch,
  type RequestEvent,
} from 'nuxt/server';

const ORIGIN = 'https://mapcn-vue.geoql.in';

const LINK_HEADER = [
  `<${ORIGIN}/llms.txt>; rel="describedby"; type="text/plain"`,
  `<${ORIGIN}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
  `<${ORIGIN}/.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"`,
].join(', ');

const SKIP_PREFIXES = [
  '/api/',
  '/r/',
  '/_nuxt',
  '/__og-image__',
  '/__nuxt_content',
];

function isProseRoute(path: string): boolean {
  if (path === '/' || path === '/faq' || path === '/examples') return true;
  if (path === '/docs' || path.startsWith('/docs/')) return true;
  return false;
}

export default defineEventHandler(async (event: RequestEvent) => {
  if (event.req.method !== 'GET') return;

  const path = getRequestURL(event).pathname;
  if (SKIP_PREFIXES.some((prefix) => path.startsWith(prefix))) return;
  if (path === '/mcp' || path === '/a2a' || path.startsWith('/.well-known/'))
    return;

  event.res.headers.append('link', LINK_HEADER);

  if (!isProseRoute(path)) return;

  // Both representations (HTML and markdown) of a prose route must carry
  // Vary: Accept — the Workers cache stores variants per the response's Vary
  // header, so an HTML entry cached without it would be served to
  // Accept: text/markdown agents (and vice versa).
  event.res.headers.set('vary', 'Accept');

  const accept = getRequestHeader(event, 'accept') ?? '';
  if (!accept.includes('text/markdown')) return;

  // Render our own HTML inside the Worker; a fetch of the public URL returns
  // empty on the deployed Worker's same-zone loopback.
  const page = await serverFetch(event, path, {
    headers: { accept: 'text/html' },
  }).catch(() => null);
  if (!page?.ok) return;

  const markdown = htmlToMarkdown(await page.text());
  if (!markdown) return;

  event.res.headers.set('content-type', 'text/markdown; charset=utf-8');
  return markdown;
});

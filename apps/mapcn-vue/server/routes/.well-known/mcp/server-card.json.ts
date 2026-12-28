import { defineEventHandler, type RequestEvent } from 'nuxt/server';

export default defineEventHandler((event: RequestEvent) => {
  event.res.headers.set('content-type', 'application/json');
  event.res.headers.set('cache-control', 'public, max-age=3600');
  return {
    $schema:
      'https://static.modelcontextprotocol.io/schemas/2025-11-25/server-card.schema.json',
    serverInfo: MCP_SERVER_INFO,
    protocolVersion: '2025-06-18',
    transport: {
      type: 'streamable-http',
      endpoint: 'https://mapcn-vue.geoql.in/mcp',
    },
    capabilities: { tools: {} },
    description:
      'MCP server for the mapcn-vue map component registry: browse, search, and fetch the source of theme-aware MapLibre GL, deck.gl, and LiDAR Vue components, with shadcn-vue CLI install commands.',
    documentationUrl: 'https://mapcn-vue.geoql.in/docs/components',
  };
});

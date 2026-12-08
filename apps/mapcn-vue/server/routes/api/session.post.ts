import type { H3Event } from 'h3';
import type { ApiRefusal, ApiSessionBody } from '~~/server/types/api-pass';
import {
  API_PASS,
  API_REFUSALS,
  apiSessionAnswer,
  apiSessionGate,
  sessionToken,
} from '~~/server/utils/api-pass';

defineRouteMeta({
  openAPI: {
    description:
      'Exchanges a Turnstile token for a 30-minute API pass, set as an ' +
      'HttpOnly cookie. Only pages of this site can call it. The routes ' +
      'under /api and /demo-assets need the pass.',
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              token: {
                type: 'string',
                description: 'Token of the Turnstile check (action api-pass).',
              },
            },
            required: ['token'],
          },
        },
      },
    },
    responses: {
      200: { description: 'The pass cookie is set.' },
      400: { description: 'The body has no token.' },
      401: { description: 'Turnstile did not confirm the token.' },
      403: {
        description: 'The request did not come from a page of this site.',
      },
      413: { description: 'The body is too large.' },
      429: { description: 'Too many passes for this address.' },
    },
  },
});

function parseSessionBody(data: unknown): ApiSessionBody {
  const token = sessionToken(data);
  if (token === null) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      data: { field: 'token' },
    });
  }
  return { token };
}

/**
 * POST /api/session — a Turnstile token in, an API pass out (rules in
 * server/utils/api-pass.ts). The Turnstile secret and the signing secret are
 * Worker secrets (NUXT_API_PASS_TURNSTILE_SECRET / NUXT_API_PASS_SECRET);
 * unset means no pass is ever issued.
 */
function refuse(event: H3Event, refusal: ApiRefusal): never {
  if (refusal.status === 429) setResponseHeader(event, 'retry-after', 60);
  throw createError({
    statusCode: refusal.status,
    statusMessage: API_REFUSALS[refusal.reason],
    data: { pass: refusal.reason },
  });
}

export default defineEventHandler(async (event: H3Event) => {
  setResponseHeader(event, 'cache-control', 'no-store');
  const ip = getRequestHeader(event, 'cf-connecting-ip') ?? '';

  // Before the body is read: a script and an address over its limit cost
  // nothing more than these two checks.
  const gate = await apiSessionGate(
    { secFetchSite: getRequestHeader(event, 'sec-fetch-site'), ip },
    event.context.cloudflare?.env?.API_SESSION_LIMITER,
  );
  if (gate) refuse(event, gate);
  if (
    Number(getRequestHeader(event, 'content-length') ?? 0) >
    API_PASS.sessionBodyBytes
  )
    throw createError({ statusCode: 413, statusMessage: 'Payload Too Large' });

  const { token } = await readValidatedBody(event, parseSessionBody);
  const answer = await apiSessionAnswer(
    { token, ip, userAgent: getRequestHeader(event, 'user-agent') ?? '' },
    useRuntimeConfig(event).apiPass,
    Date.now(),
    fetch,
  );
  if (!answer.ok) refuse(event, answer);

  setCookie(event, API_PASS.cookie, answer.pass, API_PASS.cookieOptions);
  // Readable marker only (no secret): lets the page skip a needless 401.
  setCookie(event, API_PASS.readyCookie, '1', {
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: API_PASS.seconds - 60,
  });
  return { ok: true };
});

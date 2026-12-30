import { FALLBACK_SUPABASE_URL } from '../_supabase-origin.js';

// Tencent EdgeOne Pages Edge Function:
// Proxies same-origin /sb/* requests to your Supabase project so mainland China
// mobile/WeChat users connect reliably through Tencent Cloud edge nodes.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD',
  'Access-Control-Allow-Headers':
    'apikey, authorization, content-type, x-client-info, prefer, range, accept-profile, content-profile',
};

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const upstreamOrigin = String(env?.SUPABASE_URL || FALLBACK_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');

  if (!upstreamOrigin || !/^https?:\/\//i.test(upstreamOrigin)) {
    return new Response(
      JSON.stringify({ error: 'SUPABASE_URL is not configured yet' }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS },
      }
    );
  }

  const reqUrl = new URL(request.url);
  const subPath = reqUrl.pathname.replace(/^\/sb(?=\/|$)/, '') || '/';
  const targetUrl = `${upstreamOrigin}${subPath}${reqUrl.search}`;

  const headers = new Headers();
  const forwardAllow = [
    'accept',
    'accept-language',
    'accept-profile',
    'apikey',
    'authorization',
    'content-profile',
    'content-type',
    'prefer',
    'range',
    'x-client-info',
    'x-supabase-api-version',
  ];
  for (const name of forwardAllow) {
    const val = request.headers.get(name);
    if (val !== null) headers.set(name, val);
  }

  const hasBody = !['GET', 'HEAD'].includes(request.method.toUpperCase());
  const upstreamResp = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
    redirect: 'manual',
  });

  const respHeaders = new Headers(upstreamResp.headers);
  respHeaders.delete('content-encoding');
  respHeaders.delete('content-length');
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    respHeaders.set(k, v);
  }

  return new Response(upstreamResp.body, {
    status: upstreamResp.status,
    statusText: upstreamResp.statusText,
    headers: respHeaders,
  });
}

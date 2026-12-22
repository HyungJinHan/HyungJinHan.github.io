// 글 관리 로그인 — GitHub 의 확인 코드를 토큰으로 바꿔 주는 일만 한다.
// 비밀 값은 Cloudflare 의 Secret(GITHUB_CLIENT_SECRET)에만 둔다. 이 파일에는 적지 않는다.
//
// 1. 블로그가 state 와 PKCE verifier 를 만들어 브라우저에 두고 GitHub 로그인으로 보낸다.
// 2. GitHub 가 /callback 으로 돌려보내면 코드만 블로그로 넘긴다 — 토큰은 주소에 싣지 않는다.
// 3. 블로그가 코드와 verifier 를 /token 에 보내면 비밀 값을 더해 토큰으로 바꾼다.

const CLIENT_ID = 'Iv23liUy6czZ7AbwFLPb';
const OWNER_ID = 104360734; // HyungJinHan — 이름은 바뀔 수 있어 번호로 확인한다
const BLOG = 'https://hyungjinhan.github.io';
const ADMIN = BLOG + '/admin/';

const reply = (status, body) =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': BLOG,
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    },
  });

const isText = (value, max = 512) =>
  typeof value === 'string' && value.length > 0 && value.length <= max;

function backToBlog(url) {
  const to = new URL(ADMIN);
  for (const key of ['code', 'state', 'error']) {
    const value = url.searchParams.get(key);
    if (value) to.searchParams.set(key, value);
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: to.href,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

async function exchange(env, params) {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      ...params,
    }),
  });
  const data = await response.json().catch(() => ({}));
  // GitHub 는 실패해도 200 으로 답하고 error 를 담아 준다
  return data.access_token ? data : { error: data.error || 'exchange_failed' };
}

const revoke = (env, token) =>
  fetch(`https://api.github.com/applications/${CLIENT_ID}/token`, {
    method: 'DELETE',
    headers: {
      Authorization: 'Basic ' + btoa(`${CLIENT_ID}:${env.GITHUB_CLIENT_SECRET}`),
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'devlog-login',
    },
    body: JSON.stringify({ access_token: token }),
  });

async function issue(env, params) {
  const token = await exchange(env, params);
  if (token.error) return reply(401, { error: token.error });

  const response = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${token.access_token}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'devlog-login',
    },
  });
  if (!response.ok) return reply(502, { error: 'user_check_failed' });
  const user = await response.json();
  if (user.id !== OWNER_ID) {
    await revoke(env, token.access_token);
    return reply(403, { error: 'not_owner' });
  }

  return reply(200, {
    login: user.login,
    access_token: token.access_token,
    expires_in: token.expires_in,
    refresh_token: token.refresh_token,
    refresh_token_expires_in: token.refresh_token_expires_in,
  });
}

async function handle(request, env) {
  const url = new URL(request.url);

  if (request.method === 'GET') {
    if (url.pathname === '/callback') return backToBlog(url);
    if (url.pathname === '/') return reply(200, { ok: true, ready: Boolean(env.GITHUB_CLIENT_SECRET) });
    return reply(404, { error: 'not_found' });
  }

  // 여기부터는 블로그에서 온 요청만 받는다
  if (request.headers.get('Origin') !== BLOG) return reply(403, { error: 'forbidden' });
  if (request.method === 'OPTIONS') return reply(204, null);
  if (request.method !== 'POST') return reply(405, { error: 'method_not_allowed' });
  if (!env.GITHUB_CLIENT_SECRET) return reply(500, { error: 'secret_missing' });

  const body = (await request.json().catch(() => null)) || {};

  if (url.pathname === '/token') {
    if (!isText(body.code) || !isText(body.verifier)) return reply(400, { error: 'bad_request' });
    return issue(env, { code: body.code, code_verifier: body.verifier, redirect_uri: url.origin + '/callback' });
  }
  if (url.pathname === '/refresh') {
    if (!isText(body.refresh_token)) return reply(400, { error: 'bad_request' });
    return issue(env, { grant_type: 'refresh_token', refresh_token: body.refresh_token });
  }
  if (url.pathname === '/logout') {
    if (!isText(body.access_token)) return reply(400, { error: 'bad_request' });
    const done = await revoke(env, body.access_token);
    return done.status === 204 || done.status === 404 ? reply(204, null) : reply(502, { error: 'revoke_failed' });
  }
  return reply(404, { error: 'not_found' });
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch {
      return reply(502, { error: 'github_unreachable' });
    }
  },
};

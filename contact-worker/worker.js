// 문의하기 — 설명 사이트에서 받은 문의를 GitHub 앱(봇)의 이름으로 이슈에 올린다.
// 이 템플릿을 만든 사람만 쓴다. 템플릿으로 만든 블로그에서는 올리지 않아도 된다.
//
// Cloudflare 의 Settings → Variables and Secrets 에 넣는 값
//   Text   SITE                    문의를 받는 사이트. 예: https://template.example.com (뒤에 / 를 붙이지 않는다)
//   Text   REPO                    이슈를 올릴 저장소. "계정/저장소"
//   Text   GITHUB_APP_ID           GitHub 앱의 App ID
//   Secret GITHUB_APP_PRIVATE_KEY  GitHub 앱의 비밀 키(.pem 파일의 내용 전체)
//   Secret TURNSTILE_SECRET        Cloudflare Turnstile 의 비밀 키
// 비밀 값은 이 파일에도 저장소에도 적지 않는다.

const KINDS = {
  bug: { title: '버그', label: 'bug' },
  feature: { title: '기능 요청', label: 'enhancement' },
  question: { title: '문의', label: 'question' },
};
const LIMIT = { title: 100, body: 5000, token: 2048 };
const NAMES = ['SITE', 'REPO', 'GITHUB_APP_ID', 'GITHUB_APP_PRIVATE_KEY', 'TURNSTILE_SECRET'];

const replyTo = (site) => (status, body) =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': site,
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    },
  });

const encode = (text) => new TextEncoder().encode(text);
const base64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

/** DER 의 한 덩어리: 종류, 길이, 내용 */
function der(tag, ...parts) {
  const content = parts.flatMap((part) => [...part]);
  const size = [];
  for (let rest = content.length; rest > 0; rest >>= 8) size.unshift(rest & 255);
  return Uint8Array.from([tag, ...(content.length < 128 ? [content.length] : [128 + size.length, ...size]), ...content]);
}

/** GitHub 가 주는 키는 PKCS#1 인데 Web Crypto 는 PKCS#8 만 읽으므로 겉을 한 겹 씌운다. 붙여 넣다가 줄바꿈이 바뀌어도 읽는다 */
function importKey(pem) {
  const text = pem.replaceAll('\\n', '\n');
  const bytes = Uint8Array.from(atob(text.replace(/-----[^-]+-----/g, '').replace(/\s/g, '')), (char) => char.charCodeAt(0));
  const RSA = [0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00];
  const key = text.includes('BEGIN RSA PRIVATE KEY') ? der(0x30, [0x02, 0x01, 0x00], der(0x30, RSA), der(0x04, bytes)) : bytes;
  return crypto.subtle.importKey('pkcs8', key, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}

/** 앱이 자기를 증명하는 표. GitHub 와 시계가 조금 달라도 되게 1분 앞에서 시작한다 */
async function appToken(env) {
  const now = Math.floor(Date.now() / 1000);
  const body = [{ alg: 'RS256', typ: 'JWT' }, { iat: now - 60, exp: now + 300, iss: env.GITHUB_APP_ID }]
    .map((part) => base64url(encode(JSON.stringify(part))))
    .join('.');
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', await importKey(env.GITHUB_APP_PRIVATE_KEY), encode(body));
  return `${body}.${base64url(signature)}`;
}

async function github(path, token, body) {
  const response = await fetch('https://api.github.com' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'template-contact',
    },
    body: body && JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`github ${response.status} ${path}`);
  return response.json();
}

/** 이 저장소의 이슈만 쓸 수 있는 한 시간짜리 토큰 */
async function repositoryToken(env) {
  const token = await appToken(env);
  const { id } = await github(`/repos/${env.REPO}/installation`, token);
  const issued = await github(`/app/installations/${id}/access_tokens`, token, {
    repositories: [env.REPO.split('/')[1]],
    permissions: { issues: 'write' },
  });
  return issued.token;
}

/** 사람이 보낸 것인지 */
async function isHuman(env, token, address) {
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: address ?? undefined }),
  });
  const { success, hostname } = await response.json();
  return success === true && hostname === new URL(env.SITE).hostname;
}

const read = (value, max) => (typeof value === 'string' && value.trim() && value.length <= max ? value.trim() : null);
/** @이름 을 적어 남에게 알림을 보내지 못하게 한다 */
const quiet = (text) => text.replaceAll('@', '@\u200b');

function toIssue({ kind, title, body, version }) {
  const type = Object.hasOwn(KINDS, kind) ? KINDS[kind] : null;
  const [head, content] = [read(title, LIMIT.title), read(body, LIMIT.body)];
  if (!type || !head || !content) return null;
  const from = /^\d+\.\d+\.\d+$/.test(version) ? `버전 ${version} · ` : '';
  return {
    title: `[${type.title}] ${quiet(head).replace(/\s+/g, ' ')}`,
    body: `${quiet(content)}\n\n---\n${from}문의하기 화면에서 보냄`,
    labels: [type.label],
  };
}

async function handle(request, env) {
  const reply = replyTo(env.SITE);
  const isReady = NAMES.every((name) => env[name]);
  const { pathname } = new URL(request.url);
  if (request.method === 'GET' && pathname === '/') return reply(200, { ok: true, ready: isReady });
  if (!env.SITE || request.headers.get('Origin') !== env.SITE) return reply(403, { error: 'forbidden' });
  if (request.method === 'OPTIONS') return reply(204, null);
  if (request.method !== 'POST' || pathname !== '/') return reply(404, { error: 'not_found' });
  if (!isReady) return reply(500, { error: 'settings_missing' });

  const sent = (await request.json().catch(() => null)) || {};
  const issue = toIssue(sent);
  const token = read(sent.token, LIMIT.token);
  if (!issue || !token) return reply(400, { error: 'bad_request' });
  if (!(await isHuman(env, token, request.headers.get('CF-Connecting-IP')))) return reply(403, { error: 'not_human' });

  const { html_url: url, number } = await github(`/repos/${env.REPO}/issues`, await repositoryToken(env), issue);
  return reply(201, { url, number });
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      console.error(error.message); // Cloudflare 의 Logs 에만 남는다. 비밀 값은 들어가지 않는다
      return replyTo(env.SITE)(502, { error: 'failed' });
    }
  },
};

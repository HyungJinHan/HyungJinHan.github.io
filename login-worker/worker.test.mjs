// node --test login-worker/worker.test.mjs — GitHub 응답을 흉내 내 확인한다(실제 요청 없음)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const worker = (await import('data:text/javascript,' + encodeURIComponent(source))).default;
const OWNER_ID = 42;
const BLOG = 'https://blog.test';
const HOST = 'https://login.test';
const env = { BLOG, CLIENT_ID: 'client', OWNER_ID: String(OWNER_ID), GITHUB_CLIENT_SECRET: 'test-secret' };

let calls, token, userId;
beforeEach(() => {
  calls = [];
  token = { access_token: 'a', expires_in: 28800, refresh_token: 'r', refresh_token_expires_in: 15897600 };
  userId = OWNER_ID;
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', body: init.body && JSON.parse(init.body) });
    if (url.includes('access_token')) return Response.json(token);
    if (url.endsWith('/user')) return Response.json({ id: userId, login: 'someone' });
    return new Response(null, { status: 204 });
  };
});
const call = (path, { method = 'POST', origin = BLOG, body, e = env } = {}) =>
  worker.fetch(new Request(HOST + path, { method, headers: origin ? { Origin: origin } : {}, body: body && JSON.stringify(body) }), e);

test('callback 은 코드만 블로그로 넘긴다', async () => {
  const r = await call('/callback?code=c&state=s&next=https://evil.test', { method: 'GET', origin: null });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('Location'), BLOG + '/admin/?code=c&state=s');
});
test('블로그 주소 뒤에 폴더가 있어도 된다', async () => {
  const e = { ...env, BLOG: BLOG + '/blog' };
  const back = await call('/callback?code=c&state=s', { method: 'GET', origin: null, e });
  assert.equal(back.headers.get('Location'), BLOG + '/blog/admin/?code=c&state=s');
  const r = await call('/token', { body: { code: 'c', verifier: 'v' }, e });
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), BLOG);
  assert.equal((await call('/token', { origin: 'https://evil.test', body: { code: 'c', verifier: 'v' }, e })).status, 403);
});
test('주인이면 토큰을 준다', async () => {
  const r = await call('/token', { body: { code: 'c', verifier: 'v' } });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).access_token, 'a');
  assert.equal(r.headers.get('Access-Control-Allow-Origin'), BLOG);
  assert.equal(calls[0].body.code_verifier, 'v');
  assert.equal(calls[0].body.redirect_uri, HOST + '/callback');
});
test('다른 사람이면 토큰을 거두고 막는다', async () => {
  userId = 1;
  const r = await call('/token', { body: { code: 'c', verifier: 'v' } });
  assert.equal(r.status, 403);
  assert.deepEqual(await r.json(), { error: 'not_owner' });
  assert.equal(calls.at(-1).method, 'DELETE');
});
test('다른 사이트의 요청은 GitHub 까지 가지 않는다', async () => {
  for (const origin of ['https://evil.test', null]) assert.equal((await call('/token', { origin, body: { code: 'c', verifier: 'v' } })).status, 403);
  assert.equal(calls.length, 0);
});
test('잘못된 코드 · 빈 값 · 비밀 값 없음', async () => {
  assert.equal((await call('/token', { body: { code: 'c' } })).status, 400);
  assert.equal((await call('/token', { body: { code: 'c', verifier: 'v' }, e: { ...env, GITHUB_CLIENT_SECRET: '' } })).status, 500);
  token = { error: 'bad_verification_code' };
  assert.equal((await call('/token', { body: { code: 'c', verifier: 'v' } })).status, 401);
});
test('갱신 · 로그아웃 · 사전 요청', async () => {
  assert.equal((await call('/refresh', { body: { refresh_token: 'r' } })).status, 200);
  assert.equal(calls[0].body.grant_type, 'refresh_token');
  assert.equal((await call('/logout', { body: { access_token: 'a' } })).status, 204);
  assert.equal((await call('/token', { method: 'OPTIONS' })).status, 204);
});
test('첫 주소는 준비 여부만 알린다', async () => {
  const text = await (await call('/', { method: 'GET', origin: null })).text();
  assert.deepEqual(JSON.parse(text), { ok: true, ready: true });
  assert.ok(!text.includes('test-secret'));
});

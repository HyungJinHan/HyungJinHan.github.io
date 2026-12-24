// node --test contact-worker/worker.test.mjs — GitHub 와 Turnstile 의 응답을 흉내 내 확인한다(실제 요청 없음)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const worker = (await import('data:text/javascript,' + encodeURIComponent(source))).default;
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const pem = (type) => privateKey.export({ type, format: 'pem' });
const SITE = 'https://site.test';
const env = { SITE, REPO: 'me/blog', GITHUB_APP_ID: '7', GITHUB_APP_PRIVATE_KEY: pem('pkcs1'), TURNSTILE_SECRET: 'secret' };
const good = { kind: 'bug', title: '닫히지 않음', body: '사파리에서 @someone 이 봤습니다', version: '1.0.0', token: 'human' };

let calls, check;
beforeEach(() => {
  calls = [];
  check = { success: true, hostname: 'site.test' };
  console.error = () => {};
  globalThis.fetch = async (url, { method = 'GET', headers, body }) => {
    calls.push({ url, method, auth: headers.Authorization, body: body && JSON.parse(body) });
    if (url.includes('siteverify')) return Response.json(check);
    if (url.endsWith('/installation')) return Response.json({ id: 99 });
    if (url.endsWith('/access_tokens')) return Response.json({ token: 'short' });
    if (url.endsWith('/issues')) return Response.json({ html_url: 'https://github.com/me/blog/issues/12', number: 12 });
    return new Response(null, { status: 404 });
  };
});
const send = (body = good, { origin = SITE, method = 'POST', e = env } = {}) =>
  worker.fetch(new Request('https://contact.test/', { method, headers: origin ? { Origin: origin } : {}, body: method === 'POST' ? JSON.stringify(body) : undefined }), e);

test('문의를 봇 이름으로 올린다', async () => {
  const response = await send();
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { url: 'https://github.com/me/blog/issues/12', number: 12 });
  const [human, , token, issue] = calls;
  assert.equal(human.body.response, 'human');
  assert.deepEqual(token.body, { repositories: ['blog'], permissions: { issues: 'write' } });
  assert.equal(issue.auth, 'Bearer short');
  assert.equal(issue.body.title, '[버그] 닫히지 않음');
  assert.deepEqual(issue.body.labels, ['bug']);
  assert.match(issue.body.body, /버전 1\.0\.0/);
  assert.doesNotMatch(issue.body.body, /@someone/);
});
test('GitHub 가 확인할 수 있는 서명을 만든다. 키의 모양과 줄바꿈이 달라도 된다', async () => {
  const keys = [pem('pkcs1'), pem('pkcs8'), pem('pkcs1').replaceAll('\n', ' '), pem('pkcs1').replaceAll('\n', '\\n'), pem('pkcs1').replaceAll('\n', '')];
  for (const key of keys) {
    calls = [];
    assert.equal((await send(good, { e: { ...env, GITHUB_APP_PRIVATE_KEY: key } })).status, 201);
    const [head, body, signature] = calls[1].auth.replace('Bearer ', '').split('.');
    assert.ok(verify('RSA-SHA256', Buffer.from(`${head}.${body}`), publicKey, Buffer.from(signature, 'base64url')));
    const claims = JSON.parse(Buffer.from(body, 'base64url'));
    assert.equal(claims.iss, '7');
    assert.ok(claims.exp - claims.iat <= 600);
  }
});
test('사람이 아니거나 다른 사이트에서 받은 표면 GitHub 까지 가지 않는다', async () => {
  for (const result of [{ success: false }, { success: true, hostname: 'evil.test' }]) {
    calls = [];
    check = result;
    assert.equal((await send()).status, 403);
    assert.equal(calls.length, 1);
  }
});
test('다른 사이트의 요청과 잘못 적은 문의를 막는다', async () => {
  for (const origin of ['https://evil.test', null]) assert.equal((await send(good, { origin })).status, 403);
  const wrong = [{ kind: 'constructor' }, { title: ' ' }, { title: 'a'.repeat(101) }, { body: 1 }, { body: 'a'.repeat(5001) }, { token: '' }];
  for (const change of wrong) assert.equal((await send({ ...good, ...change })).status, 400);
  assert.equal(calls.length, 0);
});
test('버전은 숫자만 받는다', async () => {
  await send({ ...good, version: '1.0.0 <b>' });
  assert.doesNotMatch(calls.at(-1).body.body, /버전/);
});
test('GitHub 가 실패하면 이유를 밖에 알리지 않는다', async () => {
  const before = globalThis.fetch;
  globalThis.fetch = (url, init) => (url.endsWith('/issues') ? Promise.resolve(new Response('no', { status: 500 })) : before(url, init));
  const response = await send();
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: 'failed' });
});
test('첫 주소는 준비 여부만 알리고 사전 요청에 답한다', async () => {
  const text = await (await send(null, { method: 'GET', origin: null })).text();
  assert.deepEqual(JSON.parse(text), { ok: true, ready: true });
  assert.deepEqual(await (await send(null, { method: 'GET', e: { SITE } })).json(), { ok: true, ready: false });
  assert.equal((await send(null, { method: 'OPTIONS' })).status, 204);
  assert.equal((await send(good, { e: { SITE } })).status, 500);
});

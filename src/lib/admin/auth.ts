import { admin } from "@/config/admin";
import { storageName } from "@/config/base-path";
import { t } from "@/lib/i18n";
import { isDemo } from "./demo";

export type Session = {
  login: string;
  token: string;
  /** 토큰이 끝나는 시각 (ms) */
  expiresAt: number;
  refreshToken?: string;
};

/** GitHub 에는 로그인했지만 블로그 주인이 아니다 */
export class NotOwnerError extends Error {}
/** 로그인 서버나 GitHub 에 닿지 못했다. 다시 하면 될 수 있다 */
export class ConnectionError extends Error {}

type Pending = { state: string; verifier: string; keep: boolean; /** 돌아와서 이어 볼 화면 */ hash: string };

const PENDING = storageName("admin-login");
const SESSION = storageName("admin-session");
/** 쓰는 도중에 끝나지 않게 이만큼 남으면 미리 새로 받는다 */
const RENEW_BEFORE = 10 * 60 * 1000;

function read<T>(storage: Storage, key: string): T | null {
  try {
    return JSON.parse(storage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

const base64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

const randomText = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));

/** GitHub 로그인 화면의 주소를 만들고, 돌아왔을 때 맞춰 볼 값을 이 탭에 둔다 */
export async function startLogin({ keep, chooseAccount = false }: { keep: boolean; chooseAccount?: boolean }) {
  const pending: Pending = { state: randomText(), verifier: randomText(), keep, hash: location.hash };
  sessionStorage.setItem(PENDING, JSON.stringify(pending));
  const challenge = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pending.verifier));
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: admin.clientId,
    redirect_uri: `${admin.loginServer}/callback`,
    state: pending.state,
    code_challenge: base64Url(new Uint8Array(challenge)),
    code_challenge_method: "S256",
    ...(chooseAccount && { prompt: "select_account" }),
  }).toString();
  return url.href;
}

/** GitHub 에서 돌아온 주소면 확인 코드를 꺼낸다. 내가 시작한 로그인이 아니면 null */
export function takeLoginCode(search: string) {
  const params = new URLSearchParams(search);
  const code = params.get("code");
  const state = params.get("state");
  if (!code && !params.has("error")) return null;
  const pending = read<Pending>(sessionStorage, PENDING);
  sessionStorage.removeItem(PENDING);
  return code && pending && pending.state === state ? { code, verifier: pending.verifier, keep: pending.keep, hash: pending.hash } : null;
}

async function ask(path: "/token" | "/refresh" | "/logout", body: Record<string, string>) {
  try {
    return await fetch(admin.loginServer + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ConnectionError();
  }
}

/** 로그인 서버의 답을 읽는다. 코드나 토큰이 이미 끝났으면 null */
async function readSession(response: Response): Promise<Session | null> {
  if (response.status === 403) throw new NotOwnerError();
  if (response.status === 401) return null;
  if (!response.ok) throw new ConnectionError();
  const data = await response.json();
  return {
    login: data.login,
    token: data.access_token,
    // 만료가 없는 토큰이면 expires_in 이 오지 않는다
    expiresAt: data.expires_in ? Date.now() + data.expires_in * 1000 : Number.MAX_SAFE_INTEGER,
    refreshToken: data.refresh_token,
  };
}

const storageFor = (keep: boolean) => (keep ? localStorage : sessionStorage);

export function forgetSession() {
  sessionStorage.removeItem(SESSION);
  localStorage.removeItem(SESSION);
}

export async function finishLogin({ code, verifier, keep }: { code: string; verifier: string; keep: boolean }) {
  const session = await readSession(await ask("/token", { code, verifier }));
  if (!session) return null;
  forgetSession();
  storageFor(keep).setItem(SESSION, JSON.stringify(session));
  return session;
}

/** 로컬에서는 로그인하지 않고 둘러본다. 창을 닫으면 끝난다 */
export function startDemo() {
  if (!isDemo) return;
  const session: Session = { login: t("체험 계정"), token: "demo", expiresAt: Number.MAX_SAFE_INTEGER };
  storageFor(false).setItem(SESSION, JSON.stringify(session));
}

function savedSession() {
  for (const keep of [false, true]) {
    const session = read<Session>(storageFor(keep), SESSION);
    if (session) return { session, keep };
  }
  return null;
}

/** 창을 닫아도 로그인을 남겨 두기로 했는지 */
export const isKept = () => savedSession()?.keep ?? false;

/** 이 브라우저에 둔 로그인. 아직 쓸 수 있는지는 확인하지 않았다 */
export const currentSession = () => savedSession()?.session ?? null;

/** 저장해 둔 로그인. 곧 끝나면 새로 받는다. 갱신 토큰은 한 번만 쓸 수 있어 탭 여러 개가 함께 쓰지 않게 줄을 세운다 */
export async function restoreSession(): Promise<Session | null> {
  return await navigator.locks.request(SESSION, async () => {
    const saved = savedSession();
    if (!saved) return null;
    const { session, keep } = saved;
    if (session.expiresAt - Date.now() > RENEW_BEFORE) return session;
    const next = session.refreshToken ? await readSession(await ask("/refresh", { refresh_token: session.refreshToken })) : null;
    if (next) storageFor(keep).setItem(SESSION, JSON.stringify(next));
    else forgetSession();
    return next;
  });
}

/** 이 브라우저에서 지우고, GitHub 에도 토큰을 없애 달라고 한다 */
export async function logout({ token }: Session) {
  forgetSession();
  if (isDemo) return;
  await ask("/logout", { access_token: token }).catch(() => {});
}

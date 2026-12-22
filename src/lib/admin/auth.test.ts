import { createHash } from "node:crypto";
import { beforeEach, expect, test, vi } from "vitest";
import {
  ConnectionError,
  currentSession,
  finishLogin,
  logout,
  NotOwnerError,
  restoreSession,
  startLogin,
  takeLoginCode,
} from "./auth";

const memory = (): Storage => {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  } as Storage;
};

const answer = (status: number, body: unknown = {}) => vi.fn(async () => new Response(JSON.stringify(body), { status }));
const tokens = (name: string, seconds = 28800) => ({
  login: "HyungJinHan",
  access_token: name,
  expires_in: seconds,
  refresh_token: `${name}-refresh`,
});
const server = (reply: ReturnType<typeof answer>) => {
  vi.stubGlobal("fetch", reply);
  return reply;
};
const login = (keep = false) => finishLogin({ code: "c", verifier: "v", keep });

beforeEach(() => {
  vi.useRealTimers();
  vi.stubGlobal("sessionStorage", memory());
  vi.stubGlobal("localStorage", memory());
  vi.stubGlobal("location", { hash: "#/edit/a" });
  let last: Promise<unknown> = Promise.resolve();
  const request = (_: string, work: () => Promise<unknown>) => (last = last.then(work, work));
  vi.stubGlobal("navigator", { locks: { request } });
});

test("돌아온 확인 코드를 내가 시작한 로그인과 맞춰 본다", async () => {
  const url = new URL(await startLogin({ keep: true }));
  const state = url.searchParams.get("state");
  const taken = takeLoginCode(`?code=abc&state=${state}`);
  expect(taken).toMatchObject({ code: "abc", keep: true, hash: "#/edit/a" });
  const challenge = createHash("sha256").update(taken!.verifier).digest("base64url");
  expect(url.searchParams.get("code_challenge")).toBe(challenge);
  expect(takeLoginCode(`?code=abc&state=${state}`)).toBeNull(); // 두 번 쓰지 못한다
});

test("남이 만든 로그인 주소와 취소한 로그인은 받지 않는다", async () => {
  expect(takeLoginCode("?code=abc&state=x")).toBeNull();
  await startLogin({ keep: false });
  expect(takeLoginCode("?code=abc&state=다른값")).toBeNull();
  await startLogin({ keep: false });
  expect(takeLoginCode("?error=access_denied")).toBeNull();
});

test("로그인 유지를 켠 때만 창을 닫아도 남는 곳에 둔다", async () => {
  server(answer(200, tokens("a")));
  await login(false);
  expect(localStorage.getItem("admin-session")).toBeNull();
  await login(true);
  expect(localStorage.getItem("admin-session")).toContain("a-refresh");
  expect(sessionStorage.getItem("admin-session")).toBeNull();
});

test("주인이 아니면 아무것도 남기지 않는다", async () => {
  server(answer(403, { error: "not_owner" }));
  await expect(login(true)).rejects.toThrow(NotOwnerError);
  expect(currentSession()).toBeNull();
});

test("아직 쓸 수 있는 로그인은 서버에 묻지 않는다", async () => {
  server(answer(200, tokens("a")));
  await login();
  const reply = server(answer(500));
  expect((await restoreSession())?.token).toBe("a");
  expect(reply).not.toHaveBeenCalled();
});

test("끝나 가는 로그인은 탭이 여러 개여도 한 번만 새로 받는다", async () => {
  server(answer(200, tokens("old", 60)));
  await login(true);
  const reply = server(answer(200, tokens("new")));
  const [first, second] = await Promise.all([restoreSession(), restoreSession()]);
  expect([first?.token, second?.token]).toEqual(["new", "new"]);
  expect(reply).toHaveBeenCalledTimes(1);
});

test("갱신을 거절당하면 지우고, 연결이 안 된 것이면 남겨 둔다", async () => {
  server(answer(200, tokens("old", 60)));
  await login(true);
  server(answer(502));
  await expect(restoreSession()).rejects.toThrow(ConnectionError);
  expect(currentSession()).not.toBeNull();
  server(answer(401));
  expect(await restoreSession()).toBeNull();
  expect(currentSession()).toBeNull();
});

test("로그아웃은 연결이 끊겨 있어도 이 브라우저에서는 지운다", async () => {
  server(answer(200, tokens("a")));
  const session = await login(true);
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError()));
  await logout(session!);
  expect(currentSession()).toBeNull();
});

import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { findBlocked, firstStep, isOwner, isResting } from "./ad-notice";

const DAY = 24 * 60 * 60_000;
const NOW = 100 * DAY;

afterEach(() => vi.unstubAllGlobals());

test("막혀 있으면 부탁하고, 방법을 본 뒤에 허용했으면 고맙다고 한다", () => {
  expect(firstStep(true, {})).toBe("ask");
  expect(firstStep(true, { isHelping: true })).toBe("how");
  expect(firstStep(false, { isHelping: true })).toBe("thanks");
  expect(firstStep(false, {})).toBeNull();
});

test("닫으면 일주일 동안 쉰다", () => {
  expect(isResting({}, NOW)).toBe(false);
  expect(isResting({ restedAt: NOW - 6 * DAY }, NOW)).toBe(true);
  expect(isResting({ restedAt: NOW - 7 * DAY }, NOW)).toBe(false);
  // 시계를 앞으로 돌려 두었다가 되돌린 컴퓨터
  expect(isResting({ restedAt: NOW + DAY }, NOW)).toBe(false);
  expect(isResting({ restedAt: NOW, isHelping: true }, NOW)).toBe(false);
});

test("글 관리에 로그인한 브라우저는 주인의 것으로 본다", () => {
  const storage = (saved: string | null) => ({ getItem: () => saved });
  vi.stubGlobal("sessionStorage", storage(null));
  vi.stubGlobal("localStorage", storage(null));
  expect(isOwner()).toBe(false);
  vi.stubGlobal("localStorage", storage('{"login":"me"}'));
  expect(isOwner()).toBe(true);
  // 저장소를 막아 두어 읽을 수 없을 때
  vi.unstubAllGlobals();
  expect(isOwner()).toBe(false);
});

describe("막혔는지 알아보기", () => {
  const connect = (...reachable: string[]) =>
    vi.stubGlobal("fetch", (url: string) => (reachable.some((part) => url.includes(part)) ? Promise.resolve(new Response()) : Promise.reject(new TypeError())));
  const find = async () => {
    const found = findBlocked("ca-pub-1");
    await vi.runAllTimersAsync();
    return found;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("location", { href: "https://blog.example/" });
    vi.stubGlobal("window", {});
  });
  afterEach(() => vi.useRealTimers());

  test("광고 코드에만 닿지 못할 때 막힌 것으로 본다", async () => {
    connect("googlesyndication", "blog.example");
    expect(await find()).toBe(false);
    connect("blog.example");
    expect(await find()).toBe(true);
    connect();
    expect(await find()).toBeNull();
  });

  test("광고 코드가 뒤늦게라도 실행되면 막힌 것이 아니다", async () => {
    connect("blog.example");
    setTimeout(() => vi.stubGlobal("window", { adsbygoogle: { loaded: true } }), 3000);
    expect(await find()).toBe(false);
  });
});

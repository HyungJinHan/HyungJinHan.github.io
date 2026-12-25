import { afterEach, expect, test, vi } from "vitest";
import { findBlocked, firstStep, isResting } from "./ad-notice";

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

test("광고 코드에만 닿지 못할 때 막힌 것으로 본다", async () => {
  const connect = (reachable: string[]) =>
    vi.stubGlobal("fetch", (url: string) => (reachable.some((part) => url.includes(part)) ? Promise.resolve(new Response()) : Promise.reject(new TypeError())));
  vi.stubGlobal("location", { href: "https://blog.example/" });
  connect(["googlesyndication", "blog.example"]);
  expect(await findBlocked("ca-pub-1")).toBe(false);
  connect(["blog.example"]);
  expect(await findBlocked("ca-pub-1")).toBe(true);
  connect([]);
  expect(await findBlocked("ca-pub-1")).toBeNull();
});

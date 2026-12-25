import { expect, test } from "vitest";
import type { Release } from "@/lib/releases";
import { newIssueUrl, toPosted } from "./contact";
import { findNewer, findNotice } from "./notice";
import { compareVersions, isFeature, releasesBetween, toVersionInfo, particleOf } from "./versions";

const info = (version: string) => ({ version, added: 0, fixed: 0 });

test("버전을 숫자로 견준다", () => {
  expect(compareVersions("1.10.0", "1.9.9")).toBeGreaterThan(0);
  expect(compareVersions("1.0.0", "1.0.0")).toBe(0);
  expect(isFeature("1.0.0", "1.0.9")).toBe(false);
  expect(isFeature("1.0.5", "1.1.0")).toBe(true);
  expect(isFeature("1.9.0", "2.0.0")).toBe(true);
});

test("다음 버전부터 새 버전까지만 고른다", () => {
  const releases = ["1.2.0", "1.1.0", "1.0.1", "1.0.0"].map((version) => ({ version }));
  expect(releasesBetween(releases, "1.0.0", "1.1.0").map(({ version }) => version)).toEqual(["1.1.0", "1.0.1"]);
});

test("몇 가지가 바뀌었는지 센다", () => {
  const item = { text: "" };
  const release = { version: "1.1.0", sections: [{ kind: "new", items: [item, item] }, { kind: "ui", items: [item] }, { kind: "fix", items: [item] }] } as Release;
  expect(toVersionInfo(release)).toEqual({ version: "1.1.0", added: 3, fixed: 1 });
});

test("숫자에 맞는 조사를 붙인다", () => {
  expect(["1.0.1", "1.0.2", "1.0.10"].map((version) => particleOf(version, "이"))).toEqual(["이", "가", "이"]);
  expect(["1.0.1", "1.0.3", "1.1.0", "1.0.7"].map((version) => particleOf(version, "로"))).toEqual(["로", "으로", "으로", "로"]);
});

test("새 버전은 한 번만 알리고 크기에 따라 모양을 고른다", () => {
  const installed = info("1.0.0");
  expect(findNotice(installed, {})).toBeNull();
  expect(findNotice(installed, { seen: "1.0.0", latest: info("1.0.0") })).toBeNull();
  expect(findNotice(installed, { seen: "1.0.0", latest: info("1.0.1") })).toMatchObject({ kind: "available", shape: "toast" });
  expect(findNotice(installed, { seen: "1.0.0", latest: info("1.1.0") })).toMatchObject({ kind: "available", shape: "dialog" });
  expect(findNotice(installed, { seen: "1.0.0", latest: info("1.1.0"), notified: "1.1.0" })).toBeNull();
  expect(findNotice(installed, { seen: "1.0.0", latest: info("1.2.0"), notified: "1.1.0" })).not.toBeNull();
});

test("블로그를 새 버전으로 바꾸면 그 소식을 먼저 알린다", () => {
  const memory = { seen: "1.0.0", latest: info("1.2.0") };
  expect(findNotice(info("1.1.0"), memory)).toMatchObject({ kind: "updated", shape: "dialog", from: "1.0.0" });
  expect(findNotice(info("1.0.1"), memory)).toMatchObject({ kind: "updated", shape: "toast" });
});

test("알리지 말라고 한 버전은 점도 찍지 않는다", () => {
  expect(findNewer("1.0.0", { latest: info("1.1.0") })?.version).toBe("1.1.0");
  expect(findNewer("1.0.0", { latest: info("1.1.0"), muted: "1.1.0" })).toBeNull();
  expect(findNewer("1.0.0", { latest: info("1.2.0"), muted: "1.1.0" })?.version).toBe("1.2.0");
});

test("문의에는 PR 과 종류를 모르는 이슈를 뺀다", () => {
  const issue = (number: number, more = {}) => ({ number, title: `[버그] 제목 ${number}`, state: "open", comments: 0, created_at: "2026-12-24T00:00:00Z", labels: [{ name: "bug" }], ...more });
  const posted = toPosted([issue(1, { pull_request: {} }), issue(2, { labels: [] }), issue(3, { state: "closed" }), issue(4), issue(5), issue(6)]);
  expect(posted.map(({ number }) => number)).toEqual([3, 4, 5, 6]);
  expect(posted[0]).toEqual({ number: 3, title: "제목 3", kind: "버그", isClosed: true, comments: 0, createdAt: "2026-12-24T00:00:00Z" });
});

test("내 계정으로 올릴 때는 적은 내용을 GitHub 화면에 채운다", () => {
  const contact = { kind: "feature", title: "카드 & 목록", version: "1.0.0" } as const;
  const url = new URL(newIssueUrl({ ...contact, body: "가".repeat(400) })!);
  expect(url.searchParams.get("title")).toBe("[기능 요청] 카드 & 목록");
  expect(url.searchParams.get("labels")).toBe("enhancement");
  expect(newIssueUrl({ ...contact, body: "가".repeat(1000) })).toBeNull();
});

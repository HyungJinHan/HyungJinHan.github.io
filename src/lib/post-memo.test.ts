import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { loadNotes, saveNotes } from "./post-memo";

const saved = new Map<string, string>();
beforeEach(() =>
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  }),
);
afterEach(() => {
  saved.clear();
  vi.unstubAllGlobals();
});

test("메모는 글마다 따로 남고, 다 비우면 저장한 것도 지운다", () => {
  saveNotes("/posts/a/", { "1번 답": "4", "2번 답": " " });
  expect(loadNotes("/posts/a/")).toEqual({ "1번 답": "4" });
  expect(loadNotes("/posts/b/")).toEqual({});
  saveNotes("/posts/a/", { "1번 답": "" });
  expect(saved.size).toBe(0);
});

test("읽을 수 없는 값이면 빈 메모로 시작한다", () => {
  saved.set("memo:/posts/a/", "{");
  expect(loadNotes("/posts/a/")).toEqual({});
  saved.set("memo:/posts/a/", '{"답":3,"뜻":"가"}');
  expect(loadNotes("/posts/a/")).toEqual({ 뜻: "가" });
});

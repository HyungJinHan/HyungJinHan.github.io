import { expect, test } from "vitest";
import { ABOUT_FILE } from "@/config/schema";
import { expandLiquid, splitCalendar } from "@/lib/markdown/liquid";
import { renderMarkdown } from "@/lib/markdown/render";
import { hasCalendar, switchCalendar } from "./calendar-text";

const TAG = "{% include post-calendar.html %}";
const BODY = `## 소개\n\n글\n\n## 글 기록 🌱\n\n${TAG}\n\n## 기술\n\n끝\n`;
const count = (body: string) =>
  splitCalendar(renderMarkdown(expandLiquid(body, { name: ABOUT_FILE, isAbout: true }), { image: () => "" })).length - 1;

test("글 기록을 끄면 제목까지 감추고, 켜면 있던 자리로 돌아온다", () => {
  const off = switchCalendar(BODY, false);
  expect(off).toBe(`## 소개\n\n글\n\n<!--\n## 글 기록 🌱\n\n${TAG}\n-->\n\n## 기술\n\n끝\n`);
  expect([hasCalendar(BODY), hasCalendar(off)]).toEqual([true, false]);
  expect(switchCalendar(off, true)).toBe(BODY);
  expect([count(BODY), count(off)]).toEqual([1, 0]);
});

test("본문에 없던 글 기록은 끝에 넣고, 여러 개면 모두 감춘다", () => {
  expect(switchCalendar("글\n", true)).toBe(`글\n\n## 글 기록 🌱\n\n${TAG}\n`);
  const off = switchCalendar(`${TAG}\n\n글\n\n${TAG}\n`, false);
  expect([hasCalendar(off), count(off)]).toEqual([false, 0]);
});

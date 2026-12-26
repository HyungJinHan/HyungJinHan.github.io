import type { Translated } from "@/lib/posts/translation";

const DAY = 24 * 60 * 60 * 1000;

export type CalendarDay = { date: string; titles: Translated<{ title: string }>[]; color: string };
/** 글 기록을 그리는 데 필요한 것 전부 */
export type Calendar = { years: CalendarYear[] };
export type CalendarYear = { year: string; count: number; days: CalendarDay[]; /** 그해에 쓴 카테고리. 많이 쓴 것부터 */ legend: { name: string; color: string }[] };
type Cell = { date: string; month: number; day: number; week: number; weekday: number };

/** 일요일부터 시작하는 주를 한 칸씩 옆으로 놓은 달력 칸 (from · to 는 1~12월) */
export function calendarCells(year: string, from: number, to: number): Cell[] {
  const start = Date.UTC(Number(year), from - 1, 1);
  const end = Date.UTC(Number(year), to, 0);
  const offset = new Date(start).getUTCDay();
  return Array.from({ length: (end - start) / DAY + 1 }, (_, index) => {
    const date = new Date(start + index * DAY);
    return {
      date: date.toISOString().slice(0, 10),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      week: Math.floor((index + offset) / 7),
      weekday: date.getUTCDay(),
    };
  });
}

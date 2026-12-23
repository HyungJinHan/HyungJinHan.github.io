import "server-only";

import { cache } from "react";
import { getPosts } from ".";
import type { Calendar, CalendarYear } from "@/lib/archive/calendar";
import { formatDate } from "./date";

/** theme.css 의 --category-1 ~ 8 */
const COLOR_COUNT = 8;

type CategoryColor = { name: string; color: string };

/** 큰 카테고리의 색. 처음 쓴 순서로 정해서 새 카테고리가 생겨도 이미 쓰던 색이 바뀌지 않는다 */
const getColors = cache(() => {
  const names = new Set(getPosts().toReversed().flatMap(({ categories }) => categories.slice(0, 1)));
  return new Map([...names].map((name, index) => [name, `var(--category-${(index % COLOR_COUNT) + 1})`]));
});

export const categoryColor = (name: string | undefined) => (name && getColors().get(name)) || "var(--text-dim)";

/** 색 이름표. 글이 많은 카테고리부터 */
function getCategoryLegend(): CategoryColor[] {
  const counts = Map.groupBy(getPosts(), ({ categories }) => categories[0]);
  return [...getColors()]
    .map(([name, color]) => ({ name, color }))
    .sort((a, b) => counts.get(b.name)!.length - counts.get(a.name)!.length);
}

/** 해마다 글을 쓴 날. 하루에 여러 카테고리를 썼으면 가장 많이 쓴 것의 색을 쓴다 */
function getCalendarYears(): CalendarYear[] {
  const years = Map.groupBy(getPosts(), ({ date }) => formatDate(date).slice(0, 4));
  return [...years].map(([year, posts]) => ({
    year,
    count: posts.length,
    days: [...Map.groupBy(posts, ({ date }) => formatDate(date).replaceAll(".", "-"))].map(([date, items]) => {
      const [most] = [...Map.groupBy(items, ({ categories }) => categories[0])].sort((a, b) => b[1].length - a[1].length);
      return { date, titles: items.map(({ title }) => title), color: categoryColor(most[0]) };
    }),
  }));
}

export const getCalendar = (): Calendar => ({ years: getCalendarYears(), legend: getCategoryLegend() });

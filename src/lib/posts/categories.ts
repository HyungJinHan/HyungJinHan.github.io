import "server-only";

import { cache } from "react";
import { getPosts, toTitles } from ".";
import type { Calendar, CalendarYear } from "@/lib/archive/calendar";
import { formatDate } from "./date";

/** theme.css 의 --category-1 ~ 8 */
const COLOR_COUNT = 8;

/** 큰 카테고리의 색. 처음 쓴 순서로 정해서 새 카테고리가 생겨도 이미 쓰던 색이 바뀌지 않는다 */
const getColors = cache(() => {
  const names = new Set(getPosts().toReversed().flatMap(({ categories }) => categories.slice(0, 1)));
  return new Map([...names].map((name, index) => [name, `var(--category-${(index % COLOR_COUNT) + 1})`]));
});

export const categoryColor = (name: string | undefined) => (name && getColors().get(name)) || "var(--text-dim)";

type Posts = ReturnType<typeof getPosts>;

/** 카테고리마다 묶는다. 글이 많은 것부터 */
const groupByCategory = (posts: Posts) => [...Map.groupBy(posts, ({ categories }) => categories[0])].sort((a, b) => b[1].length - a[1].length);

/** 해마다 글을 쓴 날. 하루에 여러 카테고리를 썼으면 가장 많이 쓴 것의 색을 쓴다 */
function getCalendarYears(): CalendarYear[] {
  const years = Map.groupBy(getPosts(), ({ date }) => formatDate(date).slice(0, 4));
  return [...years].map(([year, posts]) => ({
    year,
    count: posts.length,
    days: [...Map.groupBy(posts, ({ date }) => formatDate(date).replaceAll(".", "-"))].map(([date, items]) => {
      const [most] = groupByCategory(items);
      return { date, titles: items.map(toTitles), color: categoryColor(most[0]) };
    }),
    legend: groupByCategory(posts)
      .filter(([name]) => name)
      .map(([name]) => ({ name, color: categoryColor(name) })),
  }));
}

export const getCalendar = (): Calendar => ({ years: getCalendarYears() });

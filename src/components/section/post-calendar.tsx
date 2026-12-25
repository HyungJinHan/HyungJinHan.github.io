"use client";

import { useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Name } from "@/components/post/name";
import { calendarCells, type Calendar, type CalendarDay } from "@/lib/archive/calendar";
import { localize } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";

/** 글이 몇 개 없는 해는 거의 비어 보이므로 처음에는 이만큼 쓴 가장 최근 해를 보인다 */
const ENOUGH_POSTS = 10;
const CELL = 11;
const STEP = 14;
const TOP = 18;
const LEFT = 24;
const WEEKDAYS = [
  [1, "월"],
  [3, "수"],
  [5, "금"],
] as const;
const MONTHS = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];

/** GitHub 잔디처럼 글을 쓴 날을 칠한다. 색은 그날 쓴 글의 카테고리 */
export const PostCalendar = (calendar: Calendar) => {
  const { t } = useTranslation();
  return calendar.years.length ? <Years {...calendar} /> : <p className="text-text-dim">{t("아직 쓴 글이 없습니다.")}</p>;
};

function Years({ years, legend }: Calendar) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState((years.find(({ count }) => count >= ENOUGH_POSTS) ?? years[0]).year);
  const { year, count, days } = years.find((item) => item.year === selected)!;
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <p aria-live="polite" className="text-[15px] lg:text-sm">
          <Trans i18nKey="{{year}}년에 쓴 글 <b>{{count}}</b>개" values={{ year, count }} count={count} components={{ b: <b className="text-text-strong" /> }} />
        </p>
        <div role="group" aria-label={t("연도")} className="flex flex-wrap gap-1">
          {years.map((item) => (
            <button
              key={item.year}
              type="button"
              aria-pressed={item.year === year}
              onClick={() => setSelected(item.year)}
              className={cn(
                "h-10 rounded px-3.5 text-[15px] transition-colors lg:h-[26px] lg:px-2.5 lg:text-[13px]",
                item.year === year ? "bg-selected text-text-strong" : "text-text-dim hover:bg-hover",
              )}
            >
              {item.year}
            </button>
          ))}
        </div>
      </div>
      <div className="max-md:hidden">
        <Grid year={year} days={days} from={1} to={12} weekdays />
      </div>
      <div className="space-y-2.5 md:hidden">
        <Grid year={year} days={days} from={1} to={6} />
        <Grid year={year} days={days} from={7} to={12} />
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-[13px] text-text-dim lg:gap-x-4 lg:text-xs">
        {legend.map(({ name, color }) => (
          <li key={name} className="flex items-center gap-1.5">
            <span aria-hidden="true" style={{ background: color }} className="size-[9px] rounded-full" />
            <Name of={name} />
          </li>
        ))}
      </ul>
    </>
  );
}

type GridProps = { year: string; days: CalendarDay[]; from: number; to: number; weekdays?: boolean };

function Grid({ year, days, from, to, weekdays }: GridProps) {
  const { t, i18n } = useTranslation();
  const cells = calendarCells(year, from, to);
  const written = new Map(days.map((day) => [day.date, day]));
  const left = weekdays ? LEFT : 0;
  const width = left + (cells[cells.length - 1].week + 1) * STEP;
  const height = TOP + 7 * STEP;
  return (
    <svg
      role="img"
      aria-label={t("{{year}}년 {{from}}월부터 {{to}}월까지 글을 쓴 날", { year, from, to })}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className="h-auto max-w-full"
    >
      {weekdays &&
        WEEKDAYS.map(([weekday, label]) => (
          <text key={label} y={TOP + weekday * STEP + 9} className="fill-text-dim text-[10px]">
            {t(label)}
          </text>
        ))}
      {cells
        .filter(({ day }) => day === 1)
        .map(({ month, week, weekday }) => (
          <text key={month} x={left + (weekday === 0 ? week : week + 1) * STEP} y={10} className="fill-text-dim text-[11px]">
            {t(MONTHS[month - 1])}
          </text>
        ))}
      {cells.map(({ date, week, weekday }) => {
        const post = written.get(date);
        return (
          <rect
            key={date}
            x={left + week * STEP}
            y={TOP + weekday * STEP}
            width={CELL}
            height={CELL}
            rx={2}
            style={{ fill: post?.color ?? "var(--skeleton)" }}
          >
            {post && <title>{`${date.replaceAll("-", ".")} · ${post.titles.map((item) => localize(item, i18n.language).title).join(", ")}`}</title>}
          </rect>
        );
      })}
    </svg>
  );
}

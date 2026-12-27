import type { CSSProperties } from "react";
import { Icon } from "@/components/icons";
import { Name } from "@/components/post/name";
import { PostLink, PostText } from "@/components/post/translated";
import { T } from "@/components/ui/t";
import { buildGraph, type Branch } from "@/lib/archive/graph";
import { toTexts, type Post } from "@/lib/posts";
import { categoryColor } from "@/lib/posts/categories";
import { formatDate, toKstIso } from "@/lib/posts/date";

const monthOf = ({ date }: Post) => formatDate(date).slice(0, 7).replace(".", "-");

const ROW = "flex h-(--row) items-center gap-2.5 pl-(--graph)";

/** VS Code 의 Git Graph 처럼 카테고리는 갈래, 글은 커밋으로 그린다 */
export function CommitGraph({ posts }: { posts: Post[] }) {
  const { rows, branches, lanes } = buildGraph(
    posts.map((post) => ({ ...post, category: post.categories[0], year: formatDate(post.date).slice(0, 4) })),
  );
  const years = Map.groupBy(
    rows.map((row, index) => ({ ...row, year: row.type === "year" ? row.year : row.post.year, index })),
    ({ year }) => year,
  );
  // PC 의 60px 은 갈래가 적어도 제목 줄의 «그래프»가 한 줄에 들어가는 너비
  return (
    <div
      style={{ "--lanes": lanes } as CSSProperties}
      className="[--graph:calc(var(--lanes)*var(--lane)+8px)] [--lane:13px] [--row:52px] lg:[--graph:max(calc(var(--lanes)*var(--lane)+14px),60px)] lg:[--lane:16px] lg:[--row:30px]"
    >
      <div
        aria-hidden="true"
        className="hidden h-7 items-center gap-2.5 border-b bg-shell pr-2.5 text-xs font-bold lg:flex"
      >
        <span className="w-[calc(var(--graph)-10px)] shrink-0 pl-2.5 whitespace-nowrap"><T k="그래프" /></span>
        <span className="flex-1"><T k="제목" /></span>
        <span className="w-[130px]"><T k="카테고리" /></span>
        <span className="w-[74px] text-right"><T k="날짜" /></span>
      </div>
      <div className="relative">
        <Lines branches={branches} lanes={lanes} rows={rows.length} />
        {[...years].map(([year, items]) => (
          <section key={year}>
            <h2 className={`${ROW} relative text-base font-bold text-heading lg:text-sm`}>
              <Dot lane={0} />
              <span className="flex h-[22px] items-center gap-1.5 rounded border border-field-line bg-selected px-2">
                <Icon name="tag" size={12} />
                {year}
              </span>
              <span className="text-xs font-normal text-text-dim">
                <T k="글 {{count}}" values={{ count: items.length - 1 }} />
              </span>
            </h2>
            <ol>
              {items.map((row, order) => {
                if (row.type !== "post") return null;
                const above = items[order - 1];
                const month = monthOf(row.post);
                const isFirst = above.type === "year" || monthOf(above.post) !== month;
                return (
                  // 왼쪽 칸에서 달을 고르면 그 달의 첫 글로 온다. 그 해의 첫 글이면 해를 적은 줄부터 보인다
                  <li key={row.post.slug} id={isFirst ? month : undefined} className={above.type === "year" ? "scroll-mt-(--row)" : undefined}>
                    <Commit post={row.post} lane={row.lane} isTip={row.isTip} />
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

function Commit({ post, lane, isTip }: { post: Post; lane: number; isTip: boolean }) {
  const { date, categories } = post;
  const texts = toTexts(post);
  const color = categoryColor(categories[0]);
  const day = formatDate(date);
  const label = isTip && <BranchLabel name={categories[0]} color={color} />;
  return (
    <PostLink post={texts} prefetch={false} className={`${ROW} relative transition-colors hover:bg-hover active:bg-selected lg:pr-2.5`}>
      <Dot lane={lane} color={color} />
      <span className="flex min-w-0 flex-1 flex-col lg:flex-row lg:items-center lg:gap-2.5">
        {label && <span className="hidden max-w-2/5 shrink-0 lg:flex">{label}</span>}
        <span className="truncate text-[15px] leading-[1.35] text-link lg:text-sm"><PostText post={texts} /></span>
        <span className="mt-0.5 flex items-center gap-2 text-xs leading-[18px] text-text-dim lg:hidden">
          <time dateTime={toKstIso(date)} className="shrink-0">{day.slice(5)}</time>
          {label || <span className="truncate"><Name of={categories.at(-1)!} /></span>}
        </span>
      </span>
      <span className="hidden w-[130px] shrink-0 truncate text-xs text-text-dim lg:block"><Name of={categories.at(-1)!} /></span>
      <time dateTime={toKstIso(date)} className="hidden w-[74px] shrink-0 text-right text-xs text-text-dim lg:block">
        {day}
      </time>
    </PostLink>
  );
}

function BranchLabel({ name, color }: { name: string; color: string }) {
  return (
    <span
      style={{ borderColor: color, background: `color-mix(in srgb, ${color} 18%, transparent)` }}
      className="flex h-[18px] min-w-0 items-center gap-1 rounded border px-[7px] text-[11px] leading-4 text-text-strong"
    >
      <Icon name="branch" size={10} className="shrink-0" style={{ color }} />
      <span className="truncate"><Name of={name} /></span>
    </span>
  );
}

/** color 가 없으면 해가 바뀌는 자리의 빈 원 */
function Dot({ lane, color }: { lane: number; color?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ left: `calc(${lane + 0.5} * var(--lane) + 2px)`, background: color }}
      className={`absolute top-1/2 -translate-1/2 rounded-full ${color ? "size-[9px]" : "size-[11px] border-2 border-text-strong bg-editor"}`}
    />
  );
}

/** 칸을 1로 놓고 그린 뒤 CSS 로 늘린다. 휴대폰과 PC 의 줄 높이가 달라도 그림은 하나면 된다 */
function Lines({ branches, lanes, rows }: { branches: Branch[]; lanes: number; rows: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${lanes} ${rows}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute top-0 left-0.5 z-[1] h-full w-[calc(var(--lanes)*var(--lane))] fill-none stroke-2 *:[vector-effect:non-scaling-stroke]"
    >
      <path d={`M.5 .5V${rows}`} className="stroke-text-dim" />
      {branches.map((branch) => (
        <path key={branch.first} d={branchPath(branch, rows)} style={{ stroke: categoryColor(branch.category) }} />
      ))}
    </svg>
  );
}

function branchPath({ lane, first, last }: Branch, rows: number) {
  const x = lane + 0.5;
  const [top, start, end] = [first - 0.5, first + 0.5, last + 0.5];
  const bottom = Math.min(end + 1, rows);
  return `M.5 ${top}C.5 ${top + 0.6} ${x} ${start - 0.6} ${x} ${start}V${end}C${x} ${end + 0.6} .5 ${bottom - 0.6} .5 ${bottom}`;
}

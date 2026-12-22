import Link from "next/link";
import type { Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { cn } from "@/lib/utils";

/** 해마다 묶어 최신순으로 잇는다 */
export function Archive({ posts }: { posts: Post[] }) {
  const years = Map.groupBy(posts, ({ date }) => formatDate(date).slice(0, 4));
  return [...years].map(([year, items]) => (
    <section key={year} className="pb-5">
      <h2 className="flex items-baseline gap-2.5 pt-1 pb-2 text-xl font-medium text-heading lg:text-[22px]">
        {year}
        <span className="text-[13px] font-normal text-text-dim">글 {items.length}</span>
      </h2>
      <ol>
        {items.map((post, index) => (
          <li key={post.slug}>
            <Link
              href={post.url}
              prefetch={false}
              className="flex min-h-[54px] items-center gap-3.5 text-link transition-colors hover:bg-hover active:bg-selected lg:min-h-[34px] lg:text-[15px]"
            >
              <time dateTime={toKstIso(post.date)} className="w-[42px] shrink-0 text-[13px] text-text-dim">
                {formatDate(post.date).slice(5)}
              </time>
              <Dot first={index === 0} last={index === items.length - 1} />
              <span className="min-w-0 flex-1 py-[7px] leading-[1.4] lg:flex lg:items-center lg:gap-4 lg:py-0">
                <span className="block lg:flex-1">{post.title}</span>
                <span className="block shrink-0 text-[13px] text-text-dim">{post.categories[1] ?? post.categories[0]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  ));
}

function Dot({ first, last }: { first: boolean; last: boolean }) {
  return (
    <span aria-hidden="true" className="flex w-[9px] shrink-0 flex-col items-center self-stretch">
      <span className={cn("w-px flex-1", !first && "bg-guide")} />
      <span className="size-[7px] rounded-full bg-text-dim" />
      <span className={cn("w-px flex-1", !last && "bg-guide")} />
    </span>
  );
}

import Link from "next/link";
import { FolderIcon, MarkdownIcon } from "@/components/icons";
import type { Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";

/** 관련된 글을 탐색기처럼 카테고리 폴더 아래에 늘어놓는다 */
export function RelatedList({ posts }: { posts: Post[] }) {
  const folders = Object.entries(Object.groupBy(posts, ({ categories }) => categories.join(" / ")));
  return folders.map(([folder, items = []]) => (
    <section key={folder}>
      <h3 className="flex h-9 items-center gap-2 px-4 text-[15px] sm:px-6 lg:h-[26px] lg:px-9 lg:text-[13px]">
        <FolderIcon size={16} />
        <span className="truncate">{folder}</span>
      </h3>
      <ul>
        {items.map((post) => (
          <li key={post.slug}>
            <Link
              href={post.url}
              prefetch={false}
              className="flex items-baseline gap-x-2 py-2 pr-4 pl-[38px] text-[15px] transition-colors hover:bg-hover active:bg-selected max-lg:flex-wrap sm:pl-[46px] lg:h-8 lg:items-center lg:py-0 lg:pr-9 lg:pl-[58px] lg:text-sm"
            >
              <MarkdownIcon size={12} />
              <span className="min-w-0 truncate text-text-strong max-lg:flex-1 lg:shrink-0">{post.title}</span>
              <span className="truncate text-[13px] text-text-dim max-lg:w-full max-lg:pl-[26px] lg:flex-1">
                {post.description}
              </span>
              <time dateTime={toKstIso(post.date)} className="shrink-0 text-xs text-text-dim max-lg:hidden">
                {formatDate(post.date)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ));
}

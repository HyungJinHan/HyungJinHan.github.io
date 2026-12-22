import Link from "next/link";
import { absoluteUrl, site } from "@/config/site";
import type { Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { getNeighbors, getRelatedPosts } from "@/lib/posts/related";
import { cn } from "@/lib/utils";
import { CopyLink } from "./copy-link";
import { TagLink } from "./tag-link";

function shareLinks(post: Post) {
  const title = encodeURIComponent(`${post.title} - ${site.title}`);
  const url = encodeURIComponent(absoluteUrl(post.url));
  return [
    { name: "X", href: `https://twitter.com/intent/tweet?text=${title}&url=${url}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?title=${title}&u=${url}` },
    { name: "Telegram", href: `https://t.me/share/url?url=${url}&text=${title}` },
  ];
}

export function PostFooter({ post }: { post: Post }) {
  return (
    <footer className="mt-16 text-sm text-text-dim">
      <div className="flex flex-wrap gap-x-1.5 gap-y-2">
        {post.tags.map((name) => (
          <TagLink key={name} name={name} />
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b pb-5">
        <p>
          이 기사는 저작권자의{" "}
          <a href={site.license.url} target="_blank" rel="noopener noreferrer" className="font-bold hover:underline">
            {site.license.name}
          </a>{" "}
          라이센스를 따릅니다.
        </p>
        <div className="flex items-center gap-4">
          <span>공유하기</span>
          {shareLinks(post).map(({ name, href }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="hover:text-text-strong">
              {name}
            </a>
          ))}
          <CopyLink url={absoluteUrl(post.url)} />
        </div>
      </div>
      <RelatedPosts post={post} />
      <Neighbors post={post} />
    </footer>
  );
}

function RelatedPosts({ post }: { post: Post }) {
  const posts = getRelatedPosts(post);
  if (posts.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-lg font-bold text-heading">관련된 글</h2>
      <ul className="grid gap-3 @min-[640px]:grid-cols-3">
        {posts.map((related) => (
          <li key={related.slug}>
            <Link
              href={related.url}
              prefetch={false}
              className="block h-full rounded-lg border bg-shell p-4 transition-colors hover:bg-hover active:bg-selected"
            >
              <time dateTime={toKstIso(related.date)} className="text-xs">
                {formatDate(related.date)}
              </time>
              <h3 className="mt-1 mb-2 text-base leading-snug font-medium text-heading">{related.title}</h3>
              <p className="line-clamp-3">{related.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Neighbors({ post }: { post: Post }) {
  const { older, newer } = getNeighbors(post);
  const item = (target: Post | undefined, label: string, className?: string) =>
    target ? (
      <Link
        href={target.url}
        prefetch={false}
        className={cn("rounded-lg border p-4 transition-colors hover:bg-hover active:bg-selected", className)}
      >
        <span className="block text-xs">{label}</span>
        <span className="mt-1 block text-[15px] text-text-strong">{target.title}</span>
      </Link>
    ) : (
      <span className="max-sm:hidden" />
    );
  return (
    <nav aria-label="앞뒤 글" className="mt-10 grid gap-3 sm:grid-cols-2">
      {item(older, "← 이전 글")}
      {item(newer, "다음 글 →", "sm:text-right")}
    </nav>
  );
}

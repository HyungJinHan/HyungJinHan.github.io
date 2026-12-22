import Link from "next/link";
import { Icon, MarkdownIcon } from "@/components/icons";
import { absoluteUrl, site } from "@/config/site";
import type { Post } from "@/lib/posts";
import { getNeighbors } from "@/lib/posts/related";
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
    <footer className="mt-12 text-sm text-text-dim">
      <div className="flex flex-wrap items-center gap-2">
        <Icon name="tag" size={17} />
        {post.tags.map((name) => (
          <TagLink key={name} name={name} className="px-2.5 text-[13px] max-lg:py-[7px] max-lg:text-sm" />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p>
          이 기사는 저작권자의{" "}
          <a href={site.license.url} target="_blank" rel="noopener noreferrer" className="font-bold hover:underline">
            {site.license.name}
          </a>{" "}
          라이센스를 따릅니다.
        </p>
        <div className="flex items-center gap-4 max-lg:leading-[44px]">
          <span>공유하기</span>
          {shareLinks(post).map(({ name, href }) => (
            <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-text-strong">
              {name}
            </a>
          ))}
          <CopyLink url={absoluteUrl(post.url)} />
        </div>
      </div>
      <Neighbors post={post} />
    </footer>
  );
}

function Neighbors({ post }: { post: Post }) {
  const { older, newer } = getNeighbors(post);
  return (
    <nav
      aria-label="앞뒤 글"
      className="mt-3 flex divide-line overflow-hidden rounded border bg-shell max-sm:flex-col max-sm:divide-y sm:divide-x lg:mt-6"
    >
      {older && <Neighbor post={older} label="이전 글" arrow="←" />}
      {newer && <Neighbor post={newer} label="다음 글" arrow="→" className="sm:flex-row-reverse" />}
    </nav>
  );
}

type NeighborProps = { post: Post; label: string; arrow: string; className?: string };

function Neighbor({ post, label, arrow, className }: NeighborProps) {
  return (
    <Link
      href={post.url}
      prefetch={false}
      className={cn(
        "flex h-[52px] min-w-0 flex-1 items-center gap-2.5 px-3.5 text-[15px] transition-colors hover:bg-hover active:bg-selected max-sm:flex-none lg:h-11 lg:text-sm",
        className,
      )}
    >
      <span aria-hidden="true">{arrow}</span>
      <MarkdownIcon size={12} />
      <span className="truncate text-text-strong">{post.title}</span>
      <span className="shrink-0 text-xs">{label}</span>
    </Link>
  );
}

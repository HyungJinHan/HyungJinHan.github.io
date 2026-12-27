import { MarkdownIcon } from "@/components/icons";
import { Labeled } from "@/components/ui/labeled";
import { T } from "@/components/ui/t";
import { absoluteUrl, site } from "@/config/site";
import { toTexts, type Post } from "@/lib/posts";
import { getNeighbors } from "@/lib/posts/related";
import { cn } from "@/lib/utils";
import { CopyLink } from "./copy-link";
import { PostTags } from "./post-tags";
import { PostLink, PostText } from "./translated";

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
      <PostTags tags={post.tags} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p>
          <T
            k="이 기사는 저작권자의 <license>{{name}}</license> 라이센스를 따릅니다."
            values={{ name: site.license.name }}
            parts={{ license: { as: "a", href: site.license.url, target: "_blank", rel: "noopener noreferrer", className: "font-bold hover:underline" } }}
          />
        </p>
        <div className="flex flex-wrap items-center gap-x-4 whitespace-nowrap max-lg:leading-[44px] max-[359px]:gap-x-3">
          <span>
            <T k="공유하기" />
          </span>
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
    <Labeled
      as="nav"
      label="앞뒤 글"
      className="mt-3 flex divide-line overflow-hidden rounded border bg-shell max-sm:flex-col max-sm:divide-y sm:divide-x lg:mt-6"
    >
      {older && <Neighbor post={older} label="이전 글" arrow="←" />}
      {newer && <Neighbor post={newer} label="다음 글" arrow="→" className="sm:flex-row-reverse" />}
    </Labeled>
  );
}

type NeighborProps = { post: Post; label: string; arrow: string; className?: string };

function Neighbor({ post, label, arrow, className }: NeighborProps) {
  return (
    <PostLink
      post={toTexts(post)}
      prefetch={false}
      className={cn(
        "flex h-[52px] min-w-0 flex-1 items-center gap-2.5 px-3.5 text-[15px] transition-colors hover:bg-hover active:bg-selected max-sm:flex-none lg:h-11 lg:text-sm",
        className,
      )}
    >
      <span aria-hidden="true">{arrow}</span>
      <MarkdownIcon size={12} />
      <span className="truncate text-text-strong">
        <PostText post={toTexts(post)} />
      </span>
      <span className="shrink-0 text-xs">
        <T k={label} />
      </span>
    </PostLink>
  );
}

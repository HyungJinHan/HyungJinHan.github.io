import { MarkdownIcon } from "@/components/icons";
import { PostLink, PostText } from "@/components/post/translated";
import { toTexts, type Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";

export function PostTable({ posts }: { posts: Post[] }) {
  return (
    <ul className="-mt-2 divide-y border-b">
      {posts.map((post) => (
        <li key={post.slug}>
          <PostLink
            post={toTexts(post)}
            prefetch={false}
            className="flex min-h-[64px] items-center gap-3 py-1.5 leading-[1.4] text-link transition-colors hover:bg-hover active:bg-selected lg:min-h-[42px] lg:px-2 lg:text-[15px]"
          >
            <MarkdownIcon size={11} />
            <span className="min-w-0 flex-1"><PostText post={toTexts(post)} /></span>
            <time dateTime={toKstIso(post.date)} className="shrink-0 text-[13px] text-text-dim">
              {formatDate(post.date)}
            </time>
          </PostLink>
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import { Icon } from "@/components/icons";
import { getImageSources } from "@/lib/markdown/image";
import type { Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { fullTitle } from "./post-title";

const IMAGE_SIZES = "(min-width: 640px) 144px, calc(100vw - 32px)";

/** 휴대폰에서는 큰 이미지 카드, 넓은 화면에서는 오른쪽에 작은 이미지가 붙은 줄 */
export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="max-sm:space-y-4">
      {posts.map((post, index) => (
        <li key={post.slug}>
          <Link
            href={post.url}
            prefetch={false}
            className="flex flex-col overflow-hidden rounded-lg border bg-shell transition-colors hover:bg-hover active:bg-selected sm:flex-row-reverse sm:items-center sm:gap-6 sm:rounded-none sm:border-0 sm:border-t sm:bg-transparent sm:px-3 sm:py-[18px]"
          >
            {post.image && (
              <img
                src={post.image.path}
                {...getImageSources(post.image.path, IMAGE_SIZES)}
                alt=""
                loading={index < 2 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : undefined}
                className="h-[188px] w-full shrink-0 border-b bg-white object-contain sm:h-[76px] sm:w-36 sm:rounded sm:border-0"
              />
            )}
            <div className="min-w-0 flex-1 px-4 pt-3.5 pb-4 sm:p-0">
              <h2 className="text-[19px] leading-[1.4] font-medium text-heading sm:text-xl">{fullTitle(post)}</h2>
              <p className="mt-1 mb-3 line-clamp-2 text-[15px] leading-normal text-text-dim sm:mt-0.5 sm:mb-2 sm:text-sm">
                {post.description}
              </p>
              <div className="flex gap-5 text-[13px] text-text-dim sm:gap-7">
                <time dateTime={toKstIso(post.date)} className="flex shrink-0 items-center gap-2">
                  <Icon name="calendar" size={14} />
                  {formatDate(post.date)}
                </time>
                <span className="flex min-w-0 items-center gap-2">
                  <Icon name="folder" size={15} />
                  <span className="truncate">{post.categories.join(" / ")}</span>
                </span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

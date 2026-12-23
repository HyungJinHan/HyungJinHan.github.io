import Link from "next/link";
import { getImageSources } from "@/lib/markdown/image";
import type { Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { CodeLine, Declare } from "./home-code";

const IMAGE_SIZES = "(min-width: 640px) 120px, 76px";

type PostListProps = {
  posts: Post[];
  /** 배열의 이름 */
  name: string;
  /** 첫 줄의 번호 */
  start: number;
};

/** 글 목록을 코드의 배열처럼 보인다. 글 하나가 제목과 설명 두 줄을 차지한다 */
export const PostList = ({ posts, name, start }: PostListProps) => (
  <>
    <CodeLine number={start}>
      <Declare name={name} open="[" />
    </CodeLine>
    <ul>
      {posts.map((post, index) => (
        <li key={post.slug}>
          <PostRow post={post} number={start + 1 + index * 2} isFirst={index === 0} />
        </li>
      ))}
    </ul>
    <CodeLine number={start + 1 + posts.length * 2}>
      <span aria-hidden="true">];</span>
    </CodeLine>
  </>
);

function PostRow({ post, number, isFirst }: { post: Post; number: number; isFirst: boolean }) {
  const { url, title, description, date, categories, image } = post;
  return (
    <Link
      href={url}
      prefetch={false}
      className="flex items-center gap-3 py-2 pr-2 transition-colors hover:bg-hover active:bg-selected sm:gap-6 sm:py-[7px] sm:pr-3"
    >
      <div className="min-w-0 flex-1">
        <div className="code-indent truncate text-xs leading-5 text-text-dim sm:text-[13px]">
          <time dateTime={toKstIso(date)}>{formatDate(date)}</time>
          <span aria-hidden="true" className="px-2">
            |
          </span>
          {categories.length > 1 && <span className="max-sm:hidden">{categories.slice(0, -1).join(" / ")} / </span>}
          {categories.at(-1)}
        </div>
        <h2 data-line={number} className="code-line code-indent text-base leading-[26px] font-medium sm:text-lg sm:leading-7">
          <span className="quoted text-syntax-string">{title}</span>
          <span aria-hidden="true">,</span>
        </h2>
        <div data-line={number + 1} className="code-line code-indent leading-[22px] sm:leading-6">
          {description && (
            <p className="truncate text-[13px] text-syntax-comment sm:text-sm">
              <span aria-hidden="true" className="font-mono">
                {"// "}
              </span>
              {description}
            </p>
          )}
        </div>
      </div>
      {image && (
        <img
          src={image.path}
          {...getImageSources(image.path, IMAGE_SIZES)}
          alt=""
          width={120}
          height={66}
          loading={isFirst ? "eager" : "lazy"}
          className="h-[52px] w-19 shrink-0 rounded bg-white object-contain sm:h-[66px] sm:w-30"
        />
      )}
    </Link>
  );
}

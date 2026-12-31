import type { CSSProperties } from "react";
import { OnWhite } from "@/components/ui/on-white";
import { withBase } from "@/config/base-path";
import { getImageSources, getStill } from "@/lib/markdown/image";
import { toTexts, type Post } from "@/lib/posts";
import { formatDate, toKstIso } from "@/lib/posts/date";
import { CodeLine, Declare } from "./home-code";
import { Name } from "./name";
import { PostLink, PostText } from "./translated";

const IMAGE_SIZES = "(min-width: 640px) 120px, 76px";

type PostListProps = {
  posts: Post[];
  /** 배열의 이름 */
  name: string;
  /** 이름 뒤에 붙는 타입 */
  type: string;
  /** 첫 줄의 번호 */
  start: number;
};

/** 글 목록을 코드의 배열처럼 보인다. 글 하나가 제목과 설명 두 줄을 차지한다 */
export const PostList = ({ posts, name, type, start }: PostListProps) => (
  <>
    <CodeLine number={start}>
      <Declare name={name} type={type} open="[" />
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
  const { description, date, categories, image } = post;
  const texts = toTexts(post);
  const still = image && getStill(image.path);
  return (
    <PostLink
      post={texts}
      prefetch={false}
      className="group flex items-center gap-3 py-2 pr-2 transition-colors hover:bg-hover active:bg-selected sm:gap-6 sm:py-[7px] sm:pr-3"
    >
      <div className="min-w-0 flex-1">
        <div className="code-indent truncate text-xs leading-5 text-text-dim sm:text-[13px]">
          <time dateTime={toKstIso(date)}>{formatDate(date)}</time>
          <span aria-hidden="true" className="px-2">
            |
          </span>
          {categories.length > 1 && <span className="max-sm:hidden"><Name of={categories.slice(0, -1)} /> / </span>}
          <Name of={categories.at(-1)!} />
        </div>
        <h2 data-line={number} className="code-line code-indent text-base leading-[26px] font-medium sm:text-lg sm:leading-7">
          <span className="quoted text-syntax-string">
            <PostText post={texts} />
          </span>
          <span aria-hidden="true">,</span>
        </h2>
        <div data-line={number + 1} className="code-line code-indent leading-[22px] sm:leading-6">
          {description && (
            <p className="truncate text-[13px] text-syntax-comment sm:text-sm">
              <span aria-hidden="true" className="font-mono">
                {"// "}
              </span>
              <PostText post={texts} field="description" />
            </p>
          )}
        </div>
      </div>
      {image && (
        <OnWhite className="w-19 shrink-0 rounded sm:w-30">
          <img
            src={still ?? withBase(image.path)}
            {...getImageSources(image.path, IMAGE_SIZES)}
            alt=""
            width={120}
            height={66}
            loading={isFirst ? "eager" : "lazy"}
            className="h-auto max-h-[52px] w-full object-contain sm:max-h-[66px]"
          />
          {/* GIF 는 마우스를 올린 글에서만 받아 움직인다 */}
          {still && <span className="gif-on-hover" style={{ "--gif": `url("${withBase(encodeURI(image.path))}")` } as CSSProperties} />}
        </OnWhite>
      )}
    </PostLink>
  );
}

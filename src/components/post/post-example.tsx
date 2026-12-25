import { Labeled } from "@/components/ui/labeled";
import { T } from "@/components/ui/t";
import { withBaseInHtml } from "@/config/base-path";
import { renderPlain } from "@/lib/markdown";
import { PARTS, type splitExample } from "@/lib/posts/example";
import { readingMinutes } from "@/lib/posts/reading-time";
import { PostContent } from "./post-content";
import { PostHeader } from "./post-header";
import { PostTags } from "./post-tags";

type PostExampleProps = Pick<NonNullable<ReturnType<typeof splitExample>>, "figure" | "post">;

/** 글 파일과, 그 파일로 만든 글을 나란히 놓고 같은 번호로 잇는다. 글은 진짜 글과 같은 부품으로 그린다 */
export function PostExample({ figure, post }: PostExampleProps) {
  return (
    <div className="post-example-pair">
      <PostContent html={figure} />
      <Labeled as="div" role="img" label="이 파일로 만든 글의 모습" className="overflow-hidden rounded-md border border-field-line">
        <p className="post-example-url">
          <span className="truncate">
            <T k="내 블로그 주소" />
            <span className="text-text-strong">{post.url}</span>
          </span>
          <span className="part">{PARTS.url}</span>
        </p>
        <div className="post-example-page">
          <PostHeader post={{ ...post, updatedAt: null }} minutes={readingMinutes(renderPlain(post.markdown))} isExample />
          <div className="post-content" dangerouslySetInnerHTML={{ __html: numberBody(withBaseInHtml(renderPlain(post.markdown))) }} />
          <div className="mt-6 text-sm text-text-dim">
            <PostTags tags={post.tags} isExample />
          </div>
        </div>
      </Labeled>
    </div>
  );
}

/** 첫 문단과 첫 소제목에 번호를 붙인다 */
const numberBody = (html: string) =>
  html.replace("<p", `<p data-part="${PARTS.body}"`).replace(/<h[2-4]/, (tag) => `${tag} data-part="${PARTS.heading}"`);

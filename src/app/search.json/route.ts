import { renderPlain } from "@/lib/markdown";
import { getPosts } from "@/lib/posts";
import type { SearchItem } from "@/lib/search/match";
import { toPlainText } from "@/lib/search/text";

export const dynamic = "force-static";

/** 그래프를 그리는 코드는 읽는 글이 아니다 */
const MERMAID = /^[ \t]*```mermaid[\s\S]*?^[ \t]*```[ \t]*$/gm;

/** 검색 창을 열 때 받는 글 목록 */
export function GET() {
  const items = getPosts()
    .filter((post) => post.listed)
    .map(
      ({ title, url, categories, tags, markdown }): SearchItem => ({
        title,
        url,
        categories,
        tags,
        text: toPlainText(renderPlain(markdown.replace(MERMAID, ""))),
      }),
    );
  return Response.json(items);
}

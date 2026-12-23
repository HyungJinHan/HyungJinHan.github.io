import { describe, expect, it } from "vitest";
import { addedLines, expandLiquid } from "./liquid";
import { renderMarkdown } from "./render";

const render = (markdown: string, lines = true) => renderMarkdown(markdown, { image: () => "<img />", lines });
/** 덩어리의 이름과 줄 */
const read = (markdown: string) => [...render(markdown).matchAll(/<(\w+)[^>]*? data-line="(\d+)"/g)].map(([, tag, line]) => `${tag} ${line}`);

describe("미리보기의 줄 번호", () => {
  it("제목 · 문단 · 코드 · 인용문이 시작하는 줄을 적는다", () => {
    expect(read("## 제목\n\n첫 문단\n둘째 줄\n\n```js\na\nb\n```\n\n> 인용\n>\n> 다음\n{: .prompt-tip }\n\n끝")).toEqual([
      "h2 1", "p 3", "figure 6", "blockquote 11", "p 11", "p 13", "p 16",
    ]);
  });

  it("목록 안의 목록과 표의 줄도 적는다", () => {
    expect(read("1. 하나\n   - 안쪽\n   - 둘째\n\n2. 둘\n\n   문단")).toEqual(["ol 1", "li 1", "li 2", "li 3", "li 5", "p 5", "p 7"]);
    expect(read("| 가 | 나 |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |").filter((item) => item.startsWith("tr"))).toEqual(["tr 1", "tr 3", "tr 4"]);
  });

  it("영상처럼 바꾸면서 늘어나는 줄을 센다", () => {
    const video = "{% include embed/youtube.html id='abc' %}";
    expect(expandLiquid(`${video}\n\n끝`, { name: "글" }).split("\n").length).toBe(3 + addedLines(video));
  });

  it("블로그의 글에는 적지 않는다", () => {
    expect(render("## 제목\n\n- 목록", false)).not.toContain("data-line");
  });
});

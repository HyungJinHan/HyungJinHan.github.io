import { describe, expect, it } from "vitest";
import { extractToc } from "./toc";

describe("extractToc", () => {
  it("건너뛴 단계는 한 칸만 들여쓴다", () => {
    const html = '<h2 id="a">가 <code>x</code></h2><h4 id="b">나</h4><h3 id="c">다</h3><h2 id="d">라</h2>';
    expect(extractToc(html)).toEqual([
      { id: "a", text: "가 x", depth: 0 },
      { id: "b", text: "나", depth: 1 },
      { id: "c", text: "다", depth: 1 },
      { id: "d", text: "라", depth: 0 },
    ]);
  });
});

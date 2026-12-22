import { describe, expect, it } from "vitest";
import { hasMath, renderMath } from "./math";

describe("renderMath", () => {
  it("한 줄 수식과 블록 수식을 그린다", () => {
    expect(hasMath(renderMath("<p>시간은 $O(n^2)$ 이다</p>"))).toBe(true);
    expect(renderMath("\\[x &lt; y\\]")).toContain("katex-display");
  });

  it("코드 안의 $ 는 그대로 둔다", () => {
    const code = "<pre><code>echo $A $B</code></pre><code>$x$</code>";
    expect(renderMath(code)).toBe(code);
  });

  it("다른 문단의 $ 와 짝짓지 않는다", () => {
    const text = "<p>$5</p><p>$10</p>";
    expect(renderMath(text)).toBe(text);
  });

  it("\\label 에 번호를 붙이고 \\eqref 로 부른다", () => {
    const html = renderMath("<pre>\\label{eq:a}</pre>\\[\\begin{equation}a\\label{eq:a}\\end{equation}\\]<p>식 \\eqref{eq:a}</p>");
    expect(html).not.toContain("katex-error");
    expect(html).toContain("<p>식 (1)</p>");
  });
});

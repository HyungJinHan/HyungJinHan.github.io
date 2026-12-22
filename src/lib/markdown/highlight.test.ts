import { describe, expect, it } from "vitest";
import { highlight } from "./highlight";

const plain = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

describe("highlight", () => {
  it("예약어 · 타입 · 함수 · 숫자에 이름을 붙인다", () => {
    const html = highlight("class Node { static main(): void { let a = 1; } }", "ts");
    expect(html).toContain('<span class="tok-keyword">class </span>');
    expect(html).toContain('<span class="tok-class">Node </span>');
    expect(html).toContain('<span class="tok-function">main</span>');
    expect(html).toContain('<span class="tok-number">1</span>');
  });

  it("복사했을 때 원래 코드와 같다", () => {
    const code = 'if (a < b && c) {\n\n  print("<b>");\n}';
    for (const lang of ["java", "ts", "sql", "text"]) expect(plain(highlight(code, lang))).toBe(code);
  });

  it("모르는 언어는 색 없이 둔다", () => {
    expect(highlight("a < b", "brainfuck")).toBe("a &lt; b");
  });
});

import { describe, expect, it } from "vitest";
import { expandLiquid } from "./liquid";

const expand = (text: string) => expandLiquid(text, { imagePath: "/assets/img/a", name: "a.md" });

describe("expandLiquid", () => {
  it("이미지 경로를 채운다", () => expect(expand("![x]({{page.image-path}}/1.png)")).toBe("![x](/assets/img/a/1.png)"));
  it("raw 안은 그대로 둔다", () => expect(expand("{% raw %}{{ site.url }}{% endraw %}")).toBe("{{ site.url }}"));
  it("모르는 문법이면 멈춘다", () => expect(() => expand("{% foo %}")).toThrow("a.md"));
});

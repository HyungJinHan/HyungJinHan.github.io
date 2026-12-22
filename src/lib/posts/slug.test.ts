import { describe, expect, it } from "vitest";
import { decodeSlug, postPath } from "./paths";
import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Computer Science", "computer-science"],
    ["정보처리기사", "정보처리기사"],
    ["S.O.L.I.D", "s-o-l-i-d"],
    ["  C++  ", "c"],
  ])("%s → %s", (name, slug) => expect(slugify(name)).toBe(slug));
});

describe("postPath", () => {
  it("괄호는 그대로 두고 ? 와 # 만 더 바꾼다", () => {
    expect(postPath("정리-(3)")).toBe(`/posts/${encodeURI("정리")}-(3)/`);
    expect(postPath("C#이란?")).toBe(`/posts/C%23${encodeURI("이란")}%3F/`);
  });
});

describe("decodeSlug", () => {
  it("% 가 든 제목도 되돌린다", () => {
    expect(decodeSlug(encodeURIComponent("트리란?"))).toBe("트리란?");
    expect(decodeSlug("C%23-100%-이해")).toBe("C#-100%-이해");
  });
});

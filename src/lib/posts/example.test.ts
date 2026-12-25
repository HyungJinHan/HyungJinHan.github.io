import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/lib/markdown/render";
import { findParts, splitExample } from "./example";

const source = `---
title: "첫 <글>"
categories: [일기, 개발]
description: "설명"
date: 2026-01-01 10:00:00 +0900
tags: [시작]
---

title: 본문

## 소제목`;
const render = (file: string, code = source) =>
  renderMarkdown(`앞\n\n\`\`\`markdown\n${code}\n\`\`\`\n{: .post-example file="${file}" }\n\n뒤`, { image: () => "" });

describe("예시로 적은 글 파일", () => {
  it("파일을 글로 읽고, 앞뒤의 글과 나눈다", () => {
    const example = splitExample(render("2026-01-01-first-post.md"))!;
    expect(example.post).toMatchObject({ url: "/posts/first-post/", title: "첫 <글>", categories: ["일기", "개발"], tags: ["시작"] });
    expect(example.before).toContain("앞");
    expect(example.after).toContain("뒤");
    expect(example.figure.match(/class="part"/g)).toHaveLength(8);
  });

  it("머리말과 본문을 나눠 번호를 붙일 줄을 찾고, 없는 것은 뺀다", () => {
    expect(Object.fromEntries(findParts(source).map(({ part, line }) => [part, line]))).toEqual({
      title: 2, categories: 3, description: 4, date: 5, tags: 6, body: 9, heading: 11,
    });
  });

  it("글 파일로 읽을 수 없으면 코드 상자로 남긴다", () => {
    expect(splitExample(render("메모.txt"))).toBeNull();
    expect(splitExample(render("2026-01-01-a.md", "머리말 없음"))).toBeNull();
    expect(splitExample("<p>글</p>")).toBeNull();
  });
});

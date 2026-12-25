import { describe, expect, it } from "vitest";
import { parseKst, toKstIso } from "./date";
import { parseFrontMatter } from "./front-matter";

const head = "title: 제목\ndescription: 설명\ncategories: [Other]\ntags: [a]\nimage:\n  path: /a.png";

describe("parseFrontMatter", () => {
  it("값에 붙은 주석을 빼고 읽는다", () => {
    const post = parseFrontMatter(`---\n${head}\nimage-path: /assets/img/a # 공통 경로\n---\n본문`, "a.md");
    expect(post?.data["image-path"]).toBe("/assets/img/a");
    expect(post?.body).toBe("본문");
  });

  it("머리말이 없으면 글로 보지 않는다", () => expect(parseFrontMatter("# 레퍼런스", "README.md")).toBeNull());

  it("글쓴이를 읽고, 이름이 아니면 건너뛴다", () => {
    const read = (line: string) => parseFrontMatter(`---\n${head}\n${line}\n---\n`, "a.md")?.data.author;
    expect(read("author: Kim")).toBe("Kim");
    expect(read("author: [a, b]")).toBeUndefined();
  });

  it("카테고리는 공개할 때만 있어야 한다", () => {
    const empty = head.replace("[Other]", "[]");
    expect(parseFrontMatter(`---\n${empty}\npublished: false\n---\n`, "a.md")?.data.categories).toEqual([]);
    expect(() => parseFrontMatter(`---\n${empty}\n---\n`, "a.md")).toThrow("categories");
  });

  it("빠진 값이 있으면 어느 글인지 알려 준다", () =>
    expect(() => parseFrontMatter("---\ntitle: 제목\n---\n", "a.md")).toThrow("a.md"));
});

describe("parseKst", () => {
  it.each([
    ["2024-04-23", "2024-04-23T00:00:00+09:00"],
    ["2025-12-08 07:44:00", "2025-12-08T07:44:00+09:00"],
  ])("%s", (text, iso) => expect(toKstIso(parseKst(text))).toBe(iso));
});

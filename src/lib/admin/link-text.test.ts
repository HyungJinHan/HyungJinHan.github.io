import { expect, test } from "vitest";
import { site } from "@/config/site";
import { renderKramdown } from "@/lib/markdown/kramdown/render";
import { completeUrl, findLink, isOutside, toLink, writeLink } from "./link-text";

const at = (source: string, text: string) => ({ from: source.indexOf(text), to: source.indexOf(text) });

test("새 창으로 정한 링크에만 표시를 붙인다", () => {
  expect(writeLink({ name: "MDN", url: "https://a.com", isNewWindow: false })).toBe("[MDN](https://a.com)");
  const written = writeLink({ name: "MDN", url: "https://a.com", isNewWindow: true });
  expect(written).toBe('[MDN](https://a.com){: target="_blank" }');
  expect(renderKramdown(written)).toContain('<a href="https://a.com" target="_blank">MDN</a>');
});

test("커서가 있는 링크를 찾는다", () => {
  const source = '앞 [가](/a) 와 [나]({{ site.url }}/posts/b_(c)/ "말"){: .x target="_blank" rel="noopener" } 뒤';
  expect(findLink(source, at(source, "가"))).toMatchObject({ name: "가", url: "/a", isNewWindow: false });
  const found = findLink(source, at(source, "나"))!;
  expect(found).toMatchObject({ name: "나", url: "{{ site.url }}/posts/b_(c)/", title: ' "말"', isNewWindow: true, attributes: ".x" });
  expect(writeLink({ ...found, isNewWindow: false }, found)).toBe('[나]({{ site.url }}/posts/b_(c)/ "말"){: .x }');
  expect(findLink(source, at(source, "뒤"))).toBeUndefined();
  expect(findLink(source, { from: source.indexOf("가"), to: source.indexOf("나") })).toBeUndefined();
});

test("사진과 다른 줄의 링크는 고르지 않는다", () => {
  expect(findLink("![사진](/a.png)", { from: 3, to: 3 })).toBeUndefined();
  expect(findLink("[가](/a)\n글", { from: 9, to: 9 })).toBeUndefined();
});

test("문법이 끊기는 글자를 바꾼다", () => {
  expect(writeLink({ name: "a]b", url: "https://a.com/x y(z", isNewWindow: false })).toBe("[a\\]b](https://a.com/x%20y%28z)");
  expect(writeLink({ name: " ", url: "a.com/x", isNewWindow: false })).toBe("[https://a.com/x](https://a.com/x)");
});

test("https:// 를 빠뜨린 주소만 채운다", () => {
  expect(completeUrl("github.com/a")).toBe("https://github.com/a");
  expect(["/posts/a/", "#제목", "{{site.url}}/posts/a/", "mailto:me@example.com", "http://a.com"].map(completeUrl)).toEqual(["/posts/a/", "#제목", "{{site.url}}/posts/a/", "mailto:me@example.com", "http://a.com"]);
});

test("다른 사이트의 주소만 바깥으로 본다", () => {
  expect(["https://github.com", "github.com", "//a.com"].map(isOutside)).toEqual([true, true, true]);
  expect(["", "https://", "/posts/a/", "#a", "{{site.url}}/posts/a/", `${site.url}/posts/a/`, "mailto:me@example.com"].some(isOutside)).toBe(false);
});

test("고른 글자가 주소면 주소 칸에 넣는다", () => {
  expect(toLink("https://a.com")).toEqual({ name: "", url: "https://a.com" });
  expect(toLink("두\n줄")).toEqual({ name: "두 줄", url: "" });
});

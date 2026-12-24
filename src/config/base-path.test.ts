import { expect, test } from "vitest";
import { withBase, withBaseInHtml, withoutBase } from "./base-path";

test("블로그 안의 주소에만 폴더를 붙인다", () => {
  expect(withBase("/posts/a/", "/blog")).toBe("/blog/posts/a/");
  for (const path of ["https://a.com/b", "//a.com/b", "#a", "blob:x", ""]) expect(withBase(path, "/blog")).toBe(path);
  expect(withBase("/posts/a/", "")).toBe("/posts/a/");
});
test("폴더 이름으로 시작하는 다른 주소는 떼지 않는다", () => {
  expect(withoutBase("/blog/posts/a/", "/blog")).toBe("/posts/a/");
  expect(withoutBase("/blog", "/blog")).toBe("/");
  expect(withoutBase("/blogger/", "/blog")).toBe("/blogger/");
  expect(withoutBase("/posts/a/", "")).toBe("/posts/a/");
});
test("글에서는 태그의 주소만 바꾸고 코드와 본문은 두고, 태그 하나에 둘이 있어도 바꾼다", () => {
  const html = '<a href="/a"><img src="/b.png" alt="c"></a><a href="https://x.y/a">href="/a"</a><code>&lt;a href=&quot;/a&quot;&gt;</code><video poster="/p.png" src="/v.mp4">';
  expect(withBaseInHtml(html, "/blog")).toBe(
    '<a href="/blog/a"><img src="/blog/b.png" alt="c"></a><a href="https://x.y/a">href="/a"</a><code>&lt;a href=&quot;/a&quot;&gt;</code><video poster="/blog/p.png" src="/blog/v.mp4">',
  );
  expect(withBaseInHtml(html, "")).toBe(html);
});

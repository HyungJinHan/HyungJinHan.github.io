import { expect, test } from "vitest";
import { animateHeadings } from "./emoji";

test("제목 끝의 이모지만 움직이는 그림으로 바꾼다", () => {
  const html = animateHeadings('<h2 id="a-">소개 🌱</h2>\n<p>본문 🌱</p>\n<h3>🌱 앞</h3>');
  expect(html).toContain('<h2 id="a">소개\u00a0\u00a0<picture>');
  expect(html).toContain("/1f331/512.webp");
  expect(html).toContain("<p>본문 🌱</p>\n<h3>🌱 앞</h3>");
});

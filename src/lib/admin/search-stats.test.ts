import { expect, test } from "vitest";
import { searchProperty } from "./search-stats";

test("내 도메인은 도메인으로 등록한 이름으로 연다", () => {
  expect(searchProperty("https://example.com")).toBe("sc-domain:example.com");
  expect(searchProperty("https://www.example.com")).toBe("sc-domain:example.com");
});

test("확인 값을 적었으면 주소로 등록한 이름으로 연다", () => {
  expect(searchProperty("https://example.com", "abc")).toBe("https://example.com/");
});

test("github.io 는 폴더까지 주소로 연다", () => {
  expect(searchProperty("https://me.github.io")).toBe("https://me.github.io/");
  expect(searchProperty("https://me.github.io/blog")).toBe("https://me.github.io/blog/");
});

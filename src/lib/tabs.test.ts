import { expect, test } from "vitest";
import { nextOf, withTab } from "./tabs";

const tabs = ["/posts/a/", "/categories/web/", "/posts/b/"].map((path) => ({ path }));
const paths = (path: string) => withTab(tabs, { path }).map((tab) => tab.path);

test("새로 연 것은 맨 끝에, 이미 연 것은 제자리에 둔다", () => {
  expect(paths("/tags/css/")).toEqual(["/posts/a/", "/categories/web/", "/posts/b/", "/tags/css/"]);
  expect(paths("/categories/web")).toEqual(["/posts/a/", "/categories/web", "/posts/b/"]);
});

test("다른 언어로 옮긴 글은 같은 탭에 연다", () => {
  expect(paths("/en/posts/a/")).toEqual(["/en/posts/a/", "/categories/web/", "/posts/b/"]);
});

test("보던 탭을 닫으면 오른쪽, 왼쪽, 홈 순으로 간다", () => {
  expect(nextOf(tabs, "/posts/a/")).toBe("/categories/web/");
  expect(nextOf(tabs, "/posts/b/")).toBe("/categories/web/");
  expect(nextOf(tabs.slice(0, 1), "/posts/a/")).toBe("/");
  expect(nextOf(tabs, "/없는-주소/")).toBe("/posts/b/");
});

import { expect, test } from "vitest";
import { buildExplorer, type ExplorerPost } from "./explorer-tree";
import { findTerms, foldersIn, toTerms, toYears } from "./terms";

const post = (date: string): ExplorerPost => ({ title: date, url: `/posts/${date}/`, date, updated: null });
const folders = buildExplorer([
  { categories: ["CS", "Web"], post: post("2025.11.24") },
  { categories: ["CS"], post: post("2025.11.02") },
  { categories: ["Dev", "Web"], post: post("2024.03.01") },
]);
const terms = toTerms(folders, [{ name: "web", count: 5 }, { name: "my-web", count: 9 }], "ko");

test("하위 카테고리까지 깊이와 함께 늘어놓는다", () => {
  expect(foldersIn(folders).map(({ folder, depth }) => `${depth}${folder.name}`)).toEqual(["0CS", "1Web", "0Dev", "1Web"]);
});

test("이름이 같은 카테고리는 화면이 하나이므로 합친다", () => {
  expect(terms.filter(({ name }) => name === "Web")).toEqual([{ kind: "category", name: "Web", label: "Web", count: 2 }]);
});

test("낱말로 시작하는 이름이 앞에 온다", () => {
  expect(findTerms(terms, ["web"]).map(({ name }) => name)).toEqual(["web", "Web", "my-web"]);
  expect(findTerms(terms, [])).toEqual([]);
});

test("해와 달마다 글 수를 최근 것부터 센다", () => {
  expect(toYears([post("2024.03.01"), post("2025.11.24"), post("2025.11.02"), post("2025.02.10")])).toEqual([
    { year: "2025", count: 3, months: [{ id: "2025-11", month: 11, count: 2 }, { id: "2025-02", month: 2, count: 1 }] },
    { year: "2024", count: 1, months: [{ id: "2024-03", month: 3, count: 1 }] },
  ]);
});

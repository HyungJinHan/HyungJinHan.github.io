import { expect, test } from "vitest";
import { buildGraph } from "./graph";

const post = (day: string, category?: string) => ({ category, year: day.slice(0, 4), date: new Date(day) });

test("해가 바뀌는 곳마다 줄을 하나 넣는다", () => {
  const { rows } = buildGraph([post("2025-01-02", "가"), post("2024-12-30", "가")]);
  expect(rows.map((row) => (row.type === "year" ? row.year : row.lane))).toEqual(["2025", 1, "2024", 1]);
});

test("60일 넘게 쉰 카테고리는 갈래를 나눈다", () => {
  const { branches } = buildGraph([post("2024-06-01", "가"), post("2024-05-01", "가"), post("2024-02-01", "가")]);
  expect(branches.map(({ first, last }) => [first, last])).toEqual([
    [1, 2],
    [3, 3],
  ]);
});

test("겹치는 갈래는 다른 자리에 두고, 끝난 자리는 다시 쓴다", () => {
  const { branches, lanes } = buildGraph([
    post("2024-06-05", "가"),
    post("2024-06-04", "나"),
    post("2024-06-03", "가"),
    post("2024-06-02", "다"),
    post("2024-06-01", "라"),
  ]);
  expect(Object.fromEntries(branches.map(({ category, lane }) => [category, lane]))).toEqual({ 가: 1, 나: 2, 다: 3, 라: 2 });
  expect(lanes).toBe(4);
});

test("카테고리가 없는 글은 줄기에 둔다", () => {
  const { rows, branches } = buildGraph([post("2024-06-05")]);
  expect(rows[1]).toMatchObject({ lane: 0, isTip: false });
  expect(branches).toEqual([]);
});

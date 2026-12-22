import { expect, test } from "vitest";
import { calendarCells } from "./calendar";

test("윤년 한 해를 빠짐없이 놓는다", () => {
  const cells = calendarCells("2024", 1, 12);
  expect(cells).toHaveLength(366);
  expect(cells[0]).toEqual({ date: "2024-01-01", month: 1, day: 1, week: 0, weekday: 1 });
  expect(cells.at(-1)).toMatchObject({ date: "2024-12-31", week: 52, weekday: 2 });
});

test("하반기만 놓으면 7월 1일이 첫 주다", () => {
  expect(calendarCells("2025", 7, 12)[0]).toMatchObject({ date: "2025-07-01", week: 0, weekday: 2 });
});

import { describe, expect, it } from "vitest";
import { pageNumbers } from "./pager";

describe("pageNumbers", () => {
  it.each([
    [1, 10, [1, 2, null, 10]],
    [5, 10, [1, null, 4, 5, 6, null, 10]],
    [10, 10, [1, null, 9, 10]],
    [2, 3, [1, 2, 3]],
  ])("%i / %i", (current, total, pages) => expect(pageNumbers(current, total)).toEqual(pages));
});

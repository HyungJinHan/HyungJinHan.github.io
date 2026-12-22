import { describe, expect, it } from "vitest";
import { slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Computer Science", "computer-science"],
    ["정보처리기사", "정보처리기사"],
    ["S.O.L.I.D", "s-o-l-i-d"],
    ["  C++  ", "c"],
  ])("%s → %s", (name, slug) => expect(slugify(name)).toBe(slug));
});

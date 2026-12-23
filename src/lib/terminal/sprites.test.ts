import { describe, expect, it } from "vitest";
import { FLAG, pixelsOf, RABBIT, TURTLE } from "./sprites";

describe("픽셀 그림", () => {
  it.each(Object.entries({ ...TURTLE, rabbit: RABBIT.still, rabbitRun: RABBIT.run, flag: FLAG }))("%s: 줄의 길이가 같고 모르는 색이 없다", (_, sprite) => {
    expect(new Set(sprite.map((row) => row.length)).size).toBe(1);
    expect(pixelsOf(sprite).every(({ color }) => color)).toBe(true);
  });

  it("이어진 같은 색을 한 줄로 묶는다", () => {
    expect(pixelsOf([".ooG"])).toEqual([
      { x: 1, y: 0, width: 2, color: "#20382c" },
      { x: 3, y: 0, width: 1, color: "#3f9a5f" },
    ]);
  });
});

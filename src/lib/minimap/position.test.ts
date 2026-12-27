import { describe, expect, it } from "vitest";
import { PAD, place, scrollAt, scrollBy, type Layout } from "./position";

const short: Layout = { top: 72, height: 3000, viewTop: 72, viewHeight: 800, scale: 0.125 };
const long: Layout = { ...short, height: 40000 };

describe("미니맵의 자리", () => {
  it("다 들어오면 그림은 그대로 있고 네모만 움직인다", () => {
    expect(place(0, short)).toEqual({ offset: 0, y: PAD, height: 100 });
    expect(place(800, short)).toEqual({ offset: 0, y: PAD + 100, height: 100 });
  });

  it("긴 글은 그림도 함께 올라가고, 끝까지 가면 네모가 맨 아래에 온다", () => {
    const end = place(long.height - long.viewHeight, long);
    expect(end.offset).toBe(5000 + PAD * 2 - 800);
    expect(end.y + end.height).toBe(800 - PAD);
  });

  it("글을 지나 댓글까지 가도 네모는 글 끝에 머문다", () => {
    expect(place(99999, long)).toEqual(place(long.height - long.viewHeight, long));
  });

  it("화면보다 짧은 글은 네모가 글을 다 덮는다", () => {
    expect(place(0, { ...short, height: 400 })).toEqual({ offset: 0, y: PAD, height: 50 });
  });

  it("네모를 끌면 손과 같은 만큼 움직인다", () => {
    for (const layout of [short, long]) {
      const from = 1000;
      const to = scrollBy(from, 40, layout);
      expect(place(to, layout).y - place(from, layout).y).toBeCloseTo(40);
    }
  });

  it("맨 위에서 글이 조금 아래에 있어도 손을 바로 따라간다", () => {
    const layout = { ...short, top: 130 };
    expect(place(scrollBy(0, 40, layout), layout).y - place(0, layout).y).toBeCloseTo(40);
  });

  it("아무리 끌어도 글의 처음과 끝을 넘지 않는다", () => {
    expect(scrollBy(1000, -9999, long)).toBe(0);
    expect(scrollBy(1000, 9999, long)).toBe(39200);
    expect(scrollBy(0, 100, { ...short, height: 400 })).toBe(0);
  });

  it("누른 곳이 화면 가운데에 온다", () => {
    expect(scrollAt(PAD + 200, 0, short)).toBe(1600 - 400);
    expect(scrollAt(PAD, 0, short)).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { gapOf, newSwim, speedOf, step, stroke, turtleX, type Swim } from "./swim";

const wide = { width: 1092, height: 262 };
const phone = { width: 358, height: 340 };
const size = wide;
const FRAME = 1 / 60;

/** 늘 같은 순서로 나오는 난수 */
function seeded(seed: number) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/** 틈의 가운데보다 내려가면 바로 누른다 */
function play(random: () => number, until: number, size = wide) {
  let swim = stroke(newSwim(size, random));
  while (!swim.isOver && swim.score < until) {
    const next = swim.gates.find(({ x }) => x + 36 > turtleX(size))!;
    if (swim.y > next.center + 10 && swim.speedY > -90) swim = stroke(swim);
    swim = step(swim, FRAME, size, random);
  }
  return swim;
}

const wait = (swim: Swim, seconds: number) => {
  let now = swim;
  for (let time = 0; time < seconds; time += FRAME) now = step(now, FRAME, size);
  return now;
};

describe("헤엄치는 거북이", () => {
  it("누르기 전에는 괄호가 다가오지 않는다", () => {
    const start = newSwim(size);
    const later = wait(start, 5);
    expect(later.gates).toEqual(start.gates);
    expect(later).toMatchObject({ score: 0, isOver: false });
  });

  it("누르면 떠오르고, 가만히 두면 바닥에 닿아 끝난다", () => {
    const start = stroke(newSwim(size));
    expect(wait(start, 0.2).y).toBeLessThan(start.y);
    const end = wait(start, 3);
    expect(end.isOver).toBe(true);
    expect(stroke(end)).toBe(end);
    expect(step(end, 1, size)).toBe(end);
  });

  it("틈이 화면을 벗어나지 않는다", () => {
    const random = seeded(3);
    for (const { center } of play(random, 100).gates) {
      expect(center - gapOf(size) / 2).toBeGreaterThan(0);
      expect(center + gapOf(size) / 2).toBeLessThan(size.height);
    }
  });

  it.each([1, 2, 3])("휴대폰의 좁은 화면에서도 오래 헤엄칠 수 있다 (%i)", (seed) => {
    expect(turtleX(phone)).toBeLessThan(phone.width / 4);
    expect(play(seeded(seed), 30, phone).score).toBe(30);
  });

  it("이웃한 틈의 높이는 눈에 띄게, 그러나 닿을 수 있을 만큼 달라진다", () => {
    const centers = newSwim({ ...size, width: 50_000 }, seeded(7)).gates.map(({ center }) => center);
    const shifts = centers.slice(1).map((center, index) => Math.abs(center - centers[index]));
    expect(shifts.length).toBeGreaterThan(100);
    expect(Math.min(...shifts)).toBeGreaterThanOrEqual(30);
    expect(Math.max(...shifts)).toBeLessThanOrEqual(90);
  });

  it.each([1, 2, 3, 4, 5])("잘하면 언제까지나 지나갈 수 있다 (%i)", (seed) => {
    const swim = play(seeded(seed), 100);
    expect(swim).toMatchObject({ score: 100, isOver: false });
    expect(speedOf(swim)).toBe(230);
  });

  it("괄호에 부딪히면 끝난다", () => {
    const start = stroke(newSwim(size));
    const gate = { id: 0, x: turtleX(size), center: size.height / 2 };
    expect(step({ ...start, gates: [gate] }, FRAME, size).isOver).toBe(false);
    expect(step({ ...start, gates: [{ ...gate, center: 200 }] }, FRAME, size).isOver).toBe(true);
  });
});

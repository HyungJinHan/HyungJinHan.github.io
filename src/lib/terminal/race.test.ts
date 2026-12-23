import { describe, expect, it } from "vitest";
import { accuracy, CODE, isNapping, press, rabbitAt, READY, tick, turtleAt } from "./race";

const TEXT = CODE.join("");
const start = press(READY, TEXT[0], 1000);

describe("토끼와 거북이", () => {
  it("첫 글자를 치면 출발한다", () => {
    expect(tick(READY, 99_999)).toBe(READY);
    expect(start).toMatchObject({ startedAt: 1000, typed: 1, winner: null });
  });

  it("끝까지 치면 거북이가 이긴다", () => {
    const end = [...TEXT].reduce((race, key, index) => press(race, key, 1000 + index * 200), READY);
    expect(end.winner).toBe("turtle");
    expect(turtleAt(end)).toBe(100);
    expect(accuracy(end)).toBe(100);
    expect(press(end, "x", 99_999).winner).toBe("turtle");
  });

  it("토끼는 낮잠을 자고 29.5초에 도착한다", () => {
    expect(isNapping(tick(start, 1000 + 20_000))).toBe(true);
    expect(rabbitAt(tick(start, 1000 + 20_000))).toBe(60);
    expect(tick(start, 1000 + 29_400).winner).toBeNull();
    expect(tick(start, 1000 + 29_500).winner).toBe("rabbit");
  });

  it("틀리면 토끼가 일찍 깬다", () => {
    const wrong = press(start, "?", 1100);
    expect(wrong).toMatchObject({ typed: 1, mistakes: 1, isWrong: true });
    expect(tick(wrong, 1000 + 28_000).winner).toBe("rabbit");
  });

  it("깬 뒤에 틀려도 토끼가 뒤로 가지 않는다", () => {
    const awake = tick(start, 1000 + 27_000);
    expect(rabbitAt(press(awake, "?", 1000 + 27_000))).toBe(rabbitAt(awake));
  });
});

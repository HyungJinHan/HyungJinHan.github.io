import { expect, test } from "vitest";
import { CENTER, drawnSize, MAX_ZOOM, minZoom, settleFit } from "./fit";

const WIDE = { width: 1200, height: 800 };
const SQUARE = { width: 500, height: 500 };

test("처음에는 틀을 꽉 채우고 가운데에 놓는다", () => {
  expect(drawnSize(WIDE, CENTER.zoom)).toEqual({ width: 1.5, height: 1 });
  expect(settleFit(CENTER, WIDE)).toEqual(CENTER);
});

test("가장 작게 줄이면 네 모서리가 원에 닿는다", () => {
  for (const size of [WIDE, SQUARE]) {
    const { width, height } = drawnSize(size, minZoom(size));
    expect(Math.hypot(width, height)).toBeCloseTo(1);
  }
});

test("큰 사진은 틀에 빈 곳이 생기지 않는 데까지만 움직인다", () => {
  expect(settleFit({ zoom: 1, x: 5, y: 5 }, WIDE)).toEqual({ zoom: 1, x: 0.25, y: 0 });
  expect(settleFit({ zoom: 2, x: -5, y: -5 }, SQUARE)).toEqual({ zoom: 2, x: -0.5, y: -0.5 });
});

test("줄인 사진은 틀 밖으로 나가지 않는다", () => {
  expect(settleFit({ zoom: 0.8, x: 5, y: -5 }, SQUARE).x).toBeCloseTo(0.1);
});

test("가운데에 가까우면 붙고, 크기는 정해진 범위로 맞춘다", () => {
  expect(settleFit({ zoom: 2, x: 0.01, y: 0.2 }, SQUARE)).toEqual({ zoom: 2, x: 0, y: 0.2 });
  expect(settleFit({ ...CENTER, zoom: 99 }, SQUARE).zoom).toBe(MAX_ZOOM);
  expect(settleFit({ ...CENTER, zoom: 0 }, SQUARE).zoom).toBe(minZoom(SQUARE));
});

import sharp from "sharp";
import { expect, test } from "vitest";
import { toIco } from "./ico";
import { toCardLines } from "./share-card";

const CARD = { title: "내 블로그", name: "글쓴이", job: "개발자", tagline: "한 줄 소개", host: "my-id.github.io" };

test("적지 않은 정보는 공유 그림에서 빠진다", () => {
  expect(toCardLines(CARD).lines.map(({ key }) => key)).toEqual(["blog", "author", "job", "", "#"]);
  expect(toCardLines({ ...CARD, name: "", job: " ", tagline: "" }).lines.map(({ key }) => key)).toEqual(["blog"]);
});

test("긴 글자가 있으면 모든 줄을 함께 줄인다", () => {
  const { size } = toCardLines(CARD);
  const long = toCardLines({ ...CARD, tagline: "프로필 사진에 닿지 않게 줄여야 하는 긴 소개" }).size;
  expect(long).toBeLessThan(size);
  expect(toCardLines({ ...CARD, title: "가".repeat(200) }).size).toBeGreaterThanOrEqual(26);
});

test("PNG 여러 장을 favicon.ico 하나로 묶는다", async () => {
  const draw = (size: number) => sharp({ create: { width: size, height: size, channels: 4, background: "#61afef" } }).png().toBuffer();
  const images = await Promise.all([16, 32].map(async (size) => ({ size, png: await draw(size) })));
  const ico = toIco(images);
  expect([ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([1, 2]);
  const [length, offset] = [ico.readUInt32LE(6 + 16 + 8), ico.readUInt32LE(6 + 16 + 12)];
  expect(ico.subarray(offset, offset + length)).toEqual(images[1].png);
  expect(offset + length).toBe(ico.length);
});

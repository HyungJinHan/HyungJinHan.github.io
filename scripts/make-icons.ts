// 글 관리에서 올린 아이콘 하나로 브라우저 탭 · 검색 결과 · 휴대폰 홈 화면에 쓰는 크기를 모두 만든다. 올리지 않았으면 assets/img/favicons 를 그대로 쓴다.
import { rmSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { images } from "../blog.config.json";
import { toIco } from "../src/lib/ico";

const FOLDER = "public/assets/img/favicons";
/** 투명한 곳이 검게 보이는 자리에는 흰색을 깐다 */
const FILES = [
  { name: "favicon-96x96.png", size: 96 },
  { name: "web-app-manifest-192x192.png", size: 192 },
  { name: "apple-touch-icon.png", size: 180, isFilled: true },
  { name: "web-app-manifest-512x512.png", size: 512, isFilled: true },
];
const ICO_SIZES = [16, 32, 48];

const draw = (size: number, isFilled = false) => {
  const icon = sharp(`.${images.icon}`).resize(size, size, { fit: "cover" });
  return (isFilled ? icon.flatten({ background: "#fff" }) : icon).png().toBuffer();
};

async function main() {
  if (!images.icon) return;
  await Promise.all(FILES.map(async ({ name, size, isFilled }) => writeFileSync(`${FOLDER}/${name}`, await draw(size, isFilled))));
  writeFileSync(`${FOLDER}/favicon.ico`, toIco(await Promise.all(ICO_SIZES.map(async (size) => ({ size, png: await draw(size) })))));
  rmSync(`${FOLDER}/favicon.svg`, { force: true });
}

main();

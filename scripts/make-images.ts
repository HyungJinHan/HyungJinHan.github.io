// 큰 이미지마다 화면 크기에 맞는 WebP 사본을 public/images 에 만든다. GIF 는 첫 장면만 담는다. 원본은 그대로 둔다.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, globSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname } from "node:path";
import sharp from "sharp";
import { copyPath, copyWidths, isGif, stillWidth } from "../src/config/images";

const CACHE = ".next/cache/images";
const QUALITY = 82;

async function makeCopies(file: string) {
  const source = readFileSync(file);
  const key = createHash("sha1").update(source).digest("hex");
  const { width } = await sharp(source).metadata();
  for (const target of isGif(file) ? [stillWidth(width)] : copyWidths(width)) {
    const cached = `${CACHE}/${key}-${target}-${QUALITY}.webp`;
    if (!existsSync(cached)) {
      writeFileSync(cached, await sharp(source).resize(target).webp({ quality: QUALITY, smartSubsample: true }).toBuffer());
    }
    // 원본보다 무거우면 쓰지 않는다
    if (!isGif(file) && statSync(cached).size >= source.length) continue;
    const output = `public${copyPath(`/${file}`, target)}`;
    mkdirSync(dirname(output), { recursive: true });
    copyFileSync(cached, output);
  }
}

async function main() {
  mkdirSync(CACHE, { recursive: true });
  const files = globSync("assets/img/**/*.{png,jpg,jpeg,gif}").map((file) => file.replaceAll("\\", "/"));
  const work = files.values();
  await Promise.all(
    Array.from({ length: availableParallelism() }, async () => {
      for (const file of work) await makeCopies(file);
    }),
  );
}

main();

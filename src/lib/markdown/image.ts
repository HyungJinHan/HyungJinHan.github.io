import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { imageSize } from "image-size";
import { cache } from "react";
import { withBase } from "@/config/base-path";
import { copyPath, copyWidths, isGif, stillWidth } from "@/config/images";

/** 글 본문과 대표 이미지가 화면에서 차지하는 너비 */
const CONTENT_SIZES = "(min-width: 1024px) 772px, calc(100vw - 32px)";

const PLAIN_PERCENT = /%(?![0-9A-Fa-f]{2})/g;

/** 다른 곳에서 옮겨 온 글은 제목이 폴더 이름이라 ? # % 가 들어올 수 있다. 저장소에 있는 파일이면 주소가 끊기지 않게 바꾼다 */
export function toImageUrl(src: string) {
  const escaped = src.replace(PLAIN_PERCENT, "%25").replace(/[?#]/g, encodeURIComponent);
  return escaped !== src && getImageSize(escaped) ? escaped : src;
}

/** 저장소 안 이미지의 크기. 미리 알려 주면 이미지가 뜰 때 글이 밀리지 않는다 */
export const getImageSize = cache((src: string) => {
  if (!src.startsWith("/assets/")) return null;
  const file = decodeURIComponent(src.slice(1).replace(PLAIN_PERCENT, "%25"));
  if (!existsSync(file)) return null;
  const { width, height } = imageSize(readFileSync(file));
  return { width, height };
});

/** 주소에 쉼표나 빈칸이 있으면 srcset 이 잘못 나뉜다 */
const toSource = (path: string, width: number) => `${withBase(encodeURI(path)).replace(/[,?#]/g, encodeURIComponent)} ${width}w`;

/** 화면에 맞는 가벼운 사본을 고르게 한다. 움직이는 GIF 와 사본이 없는 것(SVG 등)은 원본만 쓴다 */
export function getImageSources(src: string, sizes = CONTENT_SIZES) {
  const size = getImageSize(src);
  if (!size || isGif(src)) return null;
  const path = decodeURIComponent(src);
  const widths = copyWidths(size.width);
  const copies = widths.filter((width) => existsSync(`public${copyPath(path, width)}`));
  if (!copies.length) return null;
  const sources = copies.map((width) => toSource(copyPath(path, width), width));
  if (copies.at(-1) !== widths.at(-1)) sources.push(toSource(path, size.width));
  return { srcSet: sources.join(", "), sizes };
}

/** GIF 의 멈춘 첫 장면. 다른 그림이거나 아직 만들지 않았으면 없다 */
export function getStill(src: string) {
  const size = isGif(src) && getImageSize(src);
  if (!size) return null;
  const path = copyPath(decodeURIComponent(src), stillWidth(size.width));
  return existsSync(`public${path}`) ? withBase(encodeURI(path)).replace(/[,?#]/g, encodeURIComponent) : null;
}

import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { imageSize } from "image-size";
import { cache } from "react";

/** 저장소 안 이미지의 크기. 미리 알려 주면 이미지가 뜰 때 글이 밀리지 않는다 */
export const getImageSize = cache((src: string) => {
  if (!src.startsWith("/assets/")) return null;
  const file = decodeURI(src.slice(1));
  if (!existsSync(file)) return null;
  const { width, height } = imageSize(readFileSync(file));
  return { width, height };
});

import { postPath } from "./paths";
import { parseTranslationName } from "./translation";

const FILE_NAME = /(?:^|\/)(\d{4}-\d{1,2}-\d{1,2})-([^/]+)\.md$/;

/** 글 파일의 이름은 "날짜-주소.md" 다. 글이 아니거나 글의 번역이면 null */
export function parseFileName(path: string) {
  if (parseTranslationName(path)) return null;
  const [, date, slug] = FILE_NAME.exec(path) ?? [];
  return slug ? { date, slug, url: postPath(slug) } : null;
}

/** 주소로 쓰는 이름. 날짜가 없는 파일은 이름 그대로 */
export const slugOf = (path: string) => parseFileName(path)?.slug ?? path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");

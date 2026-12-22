import { postPath } from "./paths";

const FILE_NAME = /(?:^|\/)(\d{4}-\d{1,2}-\d{1,2})-([^/]+)\.md$/;

/** 글 파일의 이름은 "날짜-주소.md" 다. 글이 아니면 null */
export function parseFileName(path: string) {
  const [, date, slug] = FILE_NAME.exec(path) ?? [];
  return slug ? { date, slug, url: postPath(slug) } : null;
}

import "server-only";

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { getPosts } from "@/lib/posts";
import { formatDate } from "@/lib/posts/date";
import { findPostLinks } from "./links";
import type { DeployedPost } from "./posts";

/** GitHub 이 파일 내용으로 만드는 지문과 같은 값 */
function blobSha(content: Buffer) {
  return createHash("sha1").update(`blob ${content.length}\0`).update(content).digest("hex");
}

/** 비공개 글은 넣지 않는다. 이 목록은 로그인하지 않은 사람의 브라우저에도 간다 */
export const getDeployedPosts = (): DeployedPost[] =>
  getPosts().map(({ file, title, categories, date, url, listed }) => {
    const content = readFileSync(file);
    return {
      file,
      title,
      categories,
      date: formatDate(date),
      url,
      done: listed,
      sha: blobSha(content),
      links: findPostLinks(content.toString()),
    };
  });

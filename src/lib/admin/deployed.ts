import "server-only";

import { readFileSync } from "node:fs";
import { getPosts } from "@/lib/posts";
import { formatDate } from "@/lib/posts/date";
import { blobSha } from "./blob-sha";
import { findPostLinks } from "./links";
import type { DeployedPost } from "./posts";

/** 비공개 글은 넣지 않는다. 이 목록은 로그인하지 않은 사람의 브라우저에도 간다 */
export const getDeployedPosts = (): DeployedPost[] =>
  getPosts().map(({ file, title, categories, tags, date, url, listed }) => {
    const content = readFileSync(file);
    return {
      file,
      title,
      categories,
      tags,
      date: formatDate(date),
      url,
      done: listed,
      sha: blobSha(content),
      links: findPostLinks(content.toString()),
    };
  });

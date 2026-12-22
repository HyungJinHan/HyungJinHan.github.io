import "server-only";

import { cache } from "react";
import { getPosts, type Post } from ".";
import { formatDate } from "./date";
import { buildExplorer, type ExplorerPost } from "./explorer-tree";

const toItem = (post: Post): ExplorerPost => ({
  title: post.title,
  url: post.url,
  date: formatDate(post.date),
  updated: post.updatedAt && formatDate(post.updatedAt),
});

/** 글은 쓴 순서대로 늘어놓고, 작성 중인 글은 뺀다 */
export const getExplorer = cache(() =>
  buildExplorer(
    getPosts()
      .filter((post) => post.listed)
      .reverse()
      .map((post) => ({ categories: post.categories, post: toItem(post) })),
  ),
);

export const getRecentUpdates = cache((limit = 5) =>
  getPosts()
    .toSorted((a, b) => (b.updatedAt ?? b.date).getTime() - (a.updatedAt ?? a.date).getTime())
    .slice(0, limit)
    .map((post) => ({ title: post.title, url: post.url, date: formatDate(post.updatedAt ?? post.date) })),
);

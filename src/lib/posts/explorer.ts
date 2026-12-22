import "server-only";

import { cache } from "react";
import { getPosts, type Post } from ".";
import { formatDate } from "./date";

export type ExplorerPost = { title: string; url: string; date: string; updated: string | null };
export type ExplorerFolder = { name: string; count: number; folders: ExplorerFolder[]; posts: ExplorerPost[] };

const toItem = (post: Post): ExplorerPost => ({
  title: post.title,
  url: post.url,
  date: formatDate(post.date),
  updated: post.updatedAt && formatDate(post.updatedAt),
});

/** 카테고리 → 하위 카테고리 → 글. 글은 쓴 순서대로 늘어놓고, 작성 중인 글은 뺀다 */
export const getExplorer = cache((): ExplorerFolder[] => {
  const root: ExplorerFolder = { name: "", count: 0, folders: [], posts: [] };
  for (const post of getPosts().filter((item) => item.listed).reverse()) {
    let folder = root;
    for (const name of post.categories) {
      let child = folder.folders.find((item) => item.name === name);
      if (!child) folder.folders.push((child = { name, count: 0, folders: [], posts: [] }));
      child.count += 1;
      folder = child;
    }
    folder.posts.push(toItem(post));
  }
  sortFolders(root);
  return root.folders;
});

function sortFolders({ folders }: ExplorerFolder) {
  folders.sort((a, b) => (a.name < b.name ? -1 : 1));
  folders.forEach(sortFolders);
}

export const getRecentUpdates = cache((limit = 5) =>
  getPosts()
    .toSorted((a, b) => (b.updatedAt ?? b.date).getTime() - (a.updatedAt ?? a.date).getTime())
    .slice(0, limit)
    .map((post) => ({ title: post.title, url: post.url, date: formatDate(post.updatedAt ?? post.date) })),
);

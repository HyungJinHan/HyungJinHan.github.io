import { nameOf } from "@/lib/i18n";
import { localize, type Translated } from "./translation";

export type ExplorerPost = Translated<{ title: string; url: string }> & { date: string; updated: string | null };
export type ExplorerFolder<T = ExplorerPost> = { name: string; /** 고른 언어로 부르는 이름 */ label?: string; count: number; folders: ExplorerFolder<T>[]; posts: T[] };

/** 카테고리 → 하위 카테고리 → 글. 글은 받은 순서대로 늘어놓는다 */
export function buildExplorer<T>(posts: { categories: string[]; post: T }[]): ExplorerFolder<T>[] {
  const root: ExplorerFolder<T> = { name: "", count: 0, folders: [], posts: [] };
  for (const { categories, post } of posts) {
    let folder = root;
    for (const name of categories) {
      let child = folder.folders.find((item) => item.name === name);
      if (!child) folder.folders.push((child = { name, count: 0, folders: [], posts: [] }));
      child.count += 1;
      folder = child;
    }
    folder.posts.push(post);
  }
  sortFolders(root);
  return root.folders;
}

function sortFolders<T>({ folders }: ExplorerFolder<T>) {
  folders.sort((a, b) => (a.name < b.name ? -1 : 1));
  folders.forEach(sortFolders);
}

/** 폴더 이름과 글의 제목, 주소를 고른 언어의 것으로 바꾼다 */
export const localizeFolders = (folders: ExplorerFolder[], language: string): ExplorerFolder[] =>
  folders.map((folder) => ({
    ...folder,
    label: nameOf(folder.name, language),
    folders: localizeFolders(folder.folders, language),
    posts: folder.posts.map((post) => localize(post, language)),
  }));

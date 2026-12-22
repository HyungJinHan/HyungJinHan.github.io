export type ExplorerPost = { title: string; url: string; date: string; updated: string | null };
export type ExplorerFolder<T = ExplorerPost> = { name: string; count: number; folders: ExplorerFolder<T>[]; posts: T[] };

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

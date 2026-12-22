import { titleOf } from "./document";
import { isNew, type Draft, type Removal } from "./drafts";
import type { ManagedPost } from "./posts";

type Base = { id: string; title: string; /** 고치기 시작한 뒤에 GitHub 의 글이 바뀌었다 */ isStale: boolean };

/** 아직 GitHub 에 올리지 않은 것 하나 */
export type Change = Base &
  (
    | { kind: "new"; draft: Draft; post?: undefined }
    | { kind: "edit"; draft: Draft; post: ManagedPost }
    | { kind: "delete"; removal: Removal; post: ManagedPost }
  );

/** 저장소에서 사라진 글을 고치고 있었다면 새 글로 올린다. 지우려던 글이 이미 없으면 할 일도 없다 */
export function toChanges(posts: ManagedPost[], drafts: Draft[], removals: Removal[]): Change[] {
  const files = new Map(posts.map((post) => [post.file, post]));
  const removed = new Set(removals.map(({ id }) => id));
  const written = drafts
    .filter(({ id }) => !(removed.has(id) && files.has(id)))
    .map((draft): Change => {
      const { id, document, sha } = draft;
      const post = files.get(id);
      const title = titleOf(document);
      return post ? { kind: "edit", id, title, draft, post, isStale: sha !== post.sha } : { kind: "new", id, title, draft, isStale: false };
    });
  const deleted = removals.flatMap((removal): Change[] => {
    const post = files.get(removal.id);
    return post ? [{ kind: "delete", id: removal.id, title: post.title, removal, post, isStale: removal.sha !== post.sha }] : [];
  });
  return [...written, ...deleted];
}

export function defaultMessage(change: Change) {
  if (change.kind === "new") return `${change.title} ${change.draft.document.published ? "발행" : "저장"}`;
  return `${change.title} ${change.kind === "edit" ? "수정" : "삭제"}`;
}

/** 새 글이 들어갈 폴더. 같은 카테고리의 글이 있는 곳이 있으면 거기에 둔다 */
function folderFor(categories: string[], posts: ManagedPost[]) {
  const name = categories.join("/");
  const neighbor = posts.find((post) => post.categories.join("/") === name && !post.file.startsWith("_posts/notion-post/"));
  if (neighbor) return neighbor.file.slice(0, neighbor.file.lastIndexOf("/"));
  const folders = categories.map((category) => category.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")).filter(Boolean);
  return ["_posts", ...(folders.length ? folders : ["other"])].join("/");
}

/** 글 파일의 자리. 이미 있는 글은 주소를 바꿨을 때만 이름이 바뀐다 */
export function filePath({ id, draft }: { id: string; draft: Draft }, posts: ManagedPost[], today: string) {
  const { slug, categories } = draft.document;
  if (isNew(id)) return `${folderFor(categories, posts)}/${today}-${slug}.md`;
  const [, start] = /^(.*\/\d{4}-\d{1,2}-\d{1,2}-)/.exec(id)!;
  return `${start}${slug}.md`;
}

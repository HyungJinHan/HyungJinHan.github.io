import { titleOf } from "./document";
import { isNew, type Draft } from "./drafts";
import type { ManagedPost, PostStatus } from "./posts";

export type Row = {
  id: string;
  title: string;
  categories: string[];
  tags: string[];
  date: string;
  status: PostStatus;
  /** 비공개 글 가운데 아직 쓰고 있는 것 */
  writing: boolean;
  /** 이 브라우저에만 있고 아직 GitHub 에 올리지 않은 내용이 있다 */
  changed: boolean;
  /** 파일의 지문. GitHub 에 아직 없는 글에는 없다 */
  sha?: string;
};

/** 새 글은 비공개로 맨 위에, 고치던 글은 원래 자리에 둔다. 저장소에서 사라진 글을 고치고 있었다면 새 글로 남긴다 */
export function toRows(posts: ManagedPost[], drafts: Draft[]): Row[] {
  const files = new Set(posts.map(({ file }) => file));
  const documents = new Map(drafts.map(({ id, document }) => [id, document]));
  const local = drafts
    .filter(({ id }) => !files.has(id))
    .map(({ id, document }): Row => ({
      id,
      title: titleOf(document),
      categories: document.categories,
      tags: document.tags,
      date: "",
      status: "private",
      writing: !document.done,
      changed: true,
    }));
  const saved = posts.map(({ file, sha, title, categories, tags, date, status, done }): Row => {
    const document = documents.get(file);
    return {
      id: file,
      title: document ? titleOf(document) : title,
      categories: document?.categories ?? categories,
      tags: document?.tags ?? tags,
      date,
      status,
      writing: status === "private" && !(document?.done ?? done),
      changed: document !== undefined,
      sha,
    };
  });
  return [...local, ...saved];
}

export type Target = { id: string; post?: ManagedPost; draft?: Draft };

/** 주소에 적힌 글. 지운 글이거나 잘못된 주소면 null */
export function findTarget(id: string | null, posts: ManagedPost[], drafts: Draft[]): Target | null {
  if (!id) return null;
  const post = posts.find(({ file }) => file === id);
  const draft = drafts.find((item) => item.id === id);
  return post || draft || isNew(id) ? { id, post, draft } : null;
}

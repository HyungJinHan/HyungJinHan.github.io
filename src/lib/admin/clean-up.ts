import type { Change, PostChange, SamplesChange, VisibilityChange } from "./changes";
import { aboutStore, blogStore, draftStore, removalStore, visibilityStore } from "./drafts";
import { restore } from "./discard";
import { photoStore } from "./photos/store";
import { unpick } from "./picks";
import type { Plan } from "./plan";

/** 올린 것을 이 브라우저에서 치운다. 올리는 사이에 더 고쳤으면 그 내용은 이어서 고칠 수 있게 남긴다 */
export async function cleanUp(change: Change, { post, photos }: Plan, sha: string) {
  unpick([change]);
  if (change.kind === "about") cleanSetting(aboutStore, change.draft.savedAt, sha);
  else if (change.kind === "blog") cleanSetting(blogStore, change.draft.savedAt, sha);
  else if (change.kind === "samples" || change.kind === "visibility") restore(change);
  else cleanPost(change, post, sha);
  // 치우지 못한 사진은 자리만 차지한다. 내용은 이미 올라갔다
  await photoStore.release(photos).catch(() => {});
}

type Saved = { id: string; sha?: string; savedAt: number };
type Store<T> = { all: () => T[]; save: (item: T) => void; remove: (id: string) => void };

function cleanSetting<T extends Saved>(store: Store<T>, savedAt: number, sha: string) {
  for (const latest of store.all()) {
    if (latest.savedAt === savedAt) store.remove(latest.id);
    else store.save({ ...latest, sha });
  }
}

function cleanPost(change: Exclude<PostChange, SamplesChange | VisibilityChange>, post: Plan["post"], sha: string) {
  removalStore.remove(change.id);
  // 따로 고쳐 올린 글은 한꺼번에 바꾸기로 했던 것에서 뺀다
  visibilityStore.remove(change.id);
  const latest = draftStore.all().find(({ id }) => id === change.id);
  draftStore.remove(change.id);
  if (post && latest && change.kind !== "delete" && latest.savedAt !== change.draft.savedAt) draftStore.save({ ...latest, id: post.file, sha });
}

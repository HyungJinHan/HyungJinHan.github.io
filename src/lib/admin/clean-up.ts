import type { Change, PostChange } from "./changes";
import { aboutStore, draftStore, removalStore } from "./drafts";
import { photoStore } from "./photos/store";
import type { Plan } from "./plan";

/** 올린 것을 이 브라우저에서 치운다. 올리는 사이에 더 고쳤으면 그 내용은 이어서 고칠 수 있게 남긴다 */
export async function cleanUp(change: Change, { post, photos }: Plan, sha: string) {
  if (change.kind === "about") cleanAbout(change.draft.savedAt, sha);
  else cleanPost(change, post, sha);
  // 치우지 못한 사진은 자리만 차지한다. 내용은 이미 올라갔다
  await photoStore.release(photos).catch(() => {});
}

function cleanAbout(savedAt: number, sha: string) {
  for (const latest of aboutStore.all()) {
    if (latest.savedAt === savedAt) aboutStore.remove(latest.id);
    else aboutStore.save({ ...latest, sha });
  }
}

function cleanPost(change: PostChange, post: Plan["post"], sha: string) {
  removalStore.remove(change.id);
  const latest = draftStore.all().find(({ id }) => id === change.id);
  draftStore.remove(change.id);
  if (post && latest && change.kind !== "delete" && latest.savedAt !== change.draft.savedAt) draftStore.save({ ...latest, id: post.file, sha });
}

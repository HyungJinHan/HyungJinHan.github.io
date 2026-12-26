import { isSame, toDocument, type PostDocument } from "./document";
import type { Change, PostChange } from "./changes";
import { aboutStore, blogStore, draftStore, removalStore, visibilityStore } from "./drafts";
import { parseFileName } from "@/lib/posts/file-name";

/** GitHub 에 지금 있는 것에 덮어쓰기로 한다 */
export function accept(change: Change) {
  if (change.kind === "edit") draftStore.save({ ...change.draft, sha: change.post.sha });
  if (change.kind === "about") aboutStore.save({ ...change.draft, sha: change.sha });
  if (change.kind === "blog") blogStore.save({ ...change.draft, sha: change.sha });
  if (change.kind === "samples") change.removals.forEach((removal, index) => removalStore.save({ ...removal, sha: change.posts[index].sha }));
  if (change.kind === "visibility") change.items.forEach((item, index) => visibilityStore.save({ ...item, sha: change.posts[index].sha }));
  if (change.kind === "delete") removalStore.save({ ...change.removal, sha: change.post.sha });
}

/** 공개하는 글은 다 쓴 글이다. done 이 false 로 남으면 홈 목록에서 빠진다. 이미 공개된 글에 적어 둔 done 은 그대로 둔다 */
export const toPublic = (document: PostDocument, saved?: PostDocument): PostDocument => ({
  ...document,
  published: true,
  done: saved?.published ? saved.done : true,
});

/** before 는 GitHub 에 지금 있는 글. 공개를 끈 것 말고는 고친 것이 없었다면 올릴 것도 없다 */
export function makePublic(change: PostChange, before: string) {
  if (change.kind === "delete" || change.kind === "samples" || change.kind === "visibility") return;
  const saved = change.post && toDocument(before, parseFileName(change.post.file)!.slug);
  const document = toPublic(change.draft.document, saved);
  const isRestored = saved && isSame(document, saved);
  if (isRestored) draftStore.remove(change.id);
  else draftStore.save({ ...change.draft, savedAt: Date.now(), document });
}

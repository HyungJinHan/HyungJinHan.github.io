import { isSame, toDocument } from "./document";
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

/** before 는 GitHub 에 지금 있는 글. 공개를 끈 것 말고는 고친 것이 없었다면 올릴 것도 없다 */
export function makePublic(change: PostChange, before: string) {
  if (change.kind === "delete" || change.kind === "samples" || change.kind === "visibility") return;
  const document = { ...change.draft.document, published: true };
  const isRestored = change.post && isSame(document, toDocument(before, parseFileName(change.post.file)!.slug));
  if (isRestored) draftStore.remove(change.id);
  else draftStore.save({ ...change.draft, savedAt: Date.now(), document });
}

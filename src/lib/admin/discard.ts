import { t } from "@/lib/i18n";
import type { Change } from "./changes";
import { draftStore, ABOUT_ID, aboutStore, BLOG_ID, blogStore, removalStore, visibilityStore } from "./drafts";
import { photoStore } from "./photos/store";
import { unpick } from "./picks";
import type { Row } from "./rows";
import type { StarterChoice } from "./starters";

/** 이 브라우저에 쓴 내용을 버린다. 지우지 못한 사진은 다음에 열 때 치운다 */
export function discardDraft(id: string) {
  unpick([{ id }]);
  if (id === ABOUT_ID) aboutStore.remove(id);
  else if (id === BLOG_ID) blogStore.remove(id);
  else draftStore.remove(id);
  photoStore.removeOf(id).catch(() => {});
}

/** 지우거나 공개를 바꾸기로 한 글을 되돌린다 */
export function restore(change: Change) {
  unpick([change]);
  if (change.kind === "delete") removalStore.remove(change.id);
  if (change.kind === "samples") for (const { id } of change.removals) removalStore.remove(id);
  if (change.kind === "visibility") for (const { id } of change.items) visibilityStore.remove(id);
}

/** 글을 지울 때 묻는 말과 할 일. GitHub 에 있는 글은 «변경 사항»에서 지운다 */
export const toDeletion = ({ id, title, status, sha }: Row) => ({
  title: t("«{{title}}» 글을 삭제할까요?", { title }),
  action: t("삭제"),
  description: !sha
    ? t("아직 올리지 않은 글이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다.")
    : status === "private"
      ? t("블로그에는 나오지 않던 글입니다. «변경 사항»에서 «삭제하기»를 누르면 저장소에서 지워집니다. 이전 내용은 GitHub 기록에 남아 되살릴 수 있습니다.")
      : t("«변경 사항»에서 «삭제하기»를 누르면 블로그에서도 사라집니다. 이전 내용은 GitHub 기록에 남아 되살릴 수 있습니다."),
  run: () => (sha ? removalStore.save({ id, sha, savedAt: Date.now() }) : discardDraft(id)),
});

/** 틀을 지울 때 묻는 말과 할 일 */
export const toStarterDeletion = ({ id, title, saved }: StarterChoice) => ({
  title: t("«{{title}}» 틀을 삭제할까요?", { title }),
  action: t("삭제"),
  description: saved
    ? t("«변경 사항»에서 «삭제하기»를 누르면 저장소에서 지워집니다. 이 틀로 쓴 글은 그대로 남습니다.")
    : t("아직 올리지 않은 틀이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다."),
  run: () => {
    // 번역을 고치고 있었으면 그것도 함께 사라진다
    if (id !== saved?.id) discardDraft(id);
    if (saved) removalStore.save({ ...saved, savedAt: Date.now() });
  },
});

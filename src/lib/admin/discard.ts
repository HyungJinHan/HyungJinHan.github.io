import { draftStore, PROFILE_ID, profileStore, removalStore } from "./drafts";
import { photoStore } from "./photos/store";
import type { Row } from "./rows";

/** 이 브라우저에 쓴 내용을 버린다. 지우지 못한 사진은 다음에 열 때 치운다 */
export function discardDraft(id: string) {
  if (id === PROFILE_ID) profileStore.remove(id);
  else draftStore.remove(id);
  photoStore.removeOf(id).catch(() => {});
}

const RECORD = "이전 내용은 GitHub 기록에 남아 되살릴 수 있습니다.";

/** 글을 지울 때 묻는 말과 할 일. GitHub 에 있는 글은 다음에 발행할 때 지운다 */
export const toDeletion = ({ id, title, status, sha }: Row) => ({
  title: `«${title}» 글을 삭제할까요?`,
  action: "삭제",
  description: !sha
    ? "아직 올리지 않은 글이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다."
    : status === "private"
      ? `블로그에는 나오지 않던 글입니다. 다음에 발행할 때 저장소에서 지워지고, ${RECORD}`
      : `다음에 발행할 때 블로그에서도 사라집니다. ${RECORD}`,
  run: () => (sha ? removalStore.save({ id, sha, savedAt: Date.now() }) : discardDraft(id)),
});

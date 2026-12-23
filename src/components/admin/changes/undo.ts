import type { Change } from "@/lib/admin/changes";
import { discardDraft } from "@/lib/admin/discard";
import type { Confirm } from "../confirm-dialog";

/** 되돌리면 사라지는 내용이 있을 때만 묻는다 */
export function toUndo(change: Change): Confirm | null {
  if (change.kind === "delete") return null;
  const run = () => discardDraft(change.id);
  if (change.kind === "about") {
    return {
      title: "정보 화면을 되돌릴까요?",
      description: "이 브라우저에서 고친 내용을 버리고 GitHub에 있는 내용으로 돌아갑니다. 버린 내용은 되살릴 수 없습니다.",
      action: "되돌리기",
      run,
    };
  }
  return change.kind === "new"
    ? {
        title: `«${change.title}» 글을 삭제할까요?`,
        description: "아직 올리지 않은 글이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다.",
        action: "삭제",
        run,
      }
    : {
        title: `«${change.title}» 글을 되돌릴까요?`,
        description: "이 브라우저에서 고친 내용을 버리고 GitHub에 있는 글로 돌아갑니다. 버린 내용은 되살릴 수 없습니다.",
        action: "되돌리기",
        run,
      };
}

import type { Change } from "@/lib/admin/changes";
import { isStarter } from "@/lib/admin/drafts";
import { discardDraft } from "@/lib/admin/discard";
import { t } from "@/lib/i18n";
import type { Confirm } from "../confirm-dialog";

/** 되돌리면 사라지는 내용이 있을 때만 묻는다 */
export function toUndo(change: Change): Confirm | null {
  if (change.kind === "delete" || change.kind === "samples" || change.kind === "visibility") return null;
  const run = () => discardDraft(change.id);
  if (change.kind === "about") {
    return {
      title: t("정보 화면을 되돌릴까요?"),
      description: t("이 브라우저에서 고친 내용을 버리고 GitHub에 있는 내용으로 돌아갑니다. 버린 내용은 되살릴 수 없습니다."),
      action: t("되돌리기"),
      run,
    };
  }
  if (change.kind === "blog") {
    return {
      title: t("블로그 설정을 되돌릴까요?"),
      description: t("이 브라우저에서 고친 내용을 버리고 GitHub에 있는 내용으로 돌아갑니다. 버린 내용은 되살릴 수 없습니다."),
      action: t("되돌리기"),
      run,
    };
  }
  if (isStarter(change.id)) {
    return change.kind === "new"
      ? {
          title: t("«{{title}}» 틀을 삭제할까요?", { title: change.title }),
          description: t("아직 올리지 않은 틀이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다."),
          action: t("삭제"),
          run,
        }
      : {
          title: t("«{{title}}» 틀을 되돌릴까요?", { title: change.title }),
          description: t("이 브라우저에서 고친 내용을 버리고 GitHub에 있는 내용으로 돌아갑니다. 버린 내용은 되살릴 수 없습니다."),
          action: t("되돌리기"),
          run,
        };
  }
  return change.kind === "new"
    ? {
        title: t("«{{title}}» 글을 삭제할까요?", { title: change.title }),
        description: t("아직 올리지 않은 글이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다."),
        action: t("삭제"),
        run,
      }
    : {
        title: t("«{{title}}» 글을 되돌릴까요?", { title: change.title }),
        description: t("이 브라우저에서 고친 내용을 버리고 GitHub에 있는 글로 돌아갑니다. 버린 내용은 되살릴 수 없습니다."),
        action: t("되돌리기"),
        run,
      };
}

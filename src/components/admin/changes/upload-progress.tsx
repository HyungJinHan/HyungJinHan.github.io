"use client";

import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useIsDesktop } from "@/hooks/use-media";
import type { usePublish } from "@/hooks/use-publish";
import type { Progress, useTemplateUpdate } from "@/hooks/use-template-update";
import type { Change } from "@/lib/admin/changes";
import { findRevertible, type Upload } from "@/lib/admin/uploads";
import { ConfirmDialog, type Confirm } from "../confirm-dialog";
import { UpdateSteps, updateStatus } from "../update/update-steps";
import { ProgressContext, ProgressPanel } from "./progress-panel";
import { PublishSteps } from "./publish-steps";
import { statusOf } from "./upload-row";

type UploadProgressProps = {
  publisher: ReturnType<typeof usePublish>;
  updater: ReturnType<typeof useTemplateUpdate>;
  changes: Change[];
  /** 올리는 버튼에 적힌 말. 올린 것이 없을 때 보인다 */
  action?: string;
  /** 화면을 지울 수 있는 자리다 */
  canClear?: boolean;
  className?: string;
};

/** 올린 것과 템플릿을 업데이트한 것의 진행 상황 */
export function UploadProgress({ publisher: { uploads, shown, isSaving, revert, clear }, updater, changes, action = "", canClear = true, className }: UploadProgressProps) {
  const { t } = useTranslation();
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  // 설정을 또 고치고 있으면 그것부터 올리거나 버려야 한다
  const revertible = isSaving || changes.some(({ kind }) => kind === "blog") ? undefined : findRevertible(uploads);
  const askRevert = () =>
    setConfirm({
      title: t("적용하기 전으로 되돌릴까요?"),
      description: t("블로그 설정만 되돌립니다. 그 뒤에 올린 글과 고친 내용은 그대로 둡니다."),
      action: t("되돌리기"),
      run: () => void revert(revertible!.item.applied!),
    });
  const update = updater.shown;
  const isUpdateLast = isLater(update, shown[0]);
  // 하나라도 하는 중이면 지우지 않는다
  const canClearAll = canClear && !updater.isRunning && (clear || (!shown.length && updater.clear));
  const clearAll = () => {
    clear?.();
    updater.clear?.();
  };
  return (
    <>
      <ProgressPanel onClear={canClearAll ? clearAll : undefined} className={className}>
        {update && !isUpdateLast && <UpdateSteps progress={update} />}
        {(shown.length > 0 || !update) && <PublishSteps uploads={shown} action={action} onRevert={revertible && { upload: revertible.upload, run: askRevert }} />}
        {update && isUpdateLast && <UpdateSteps progress={update} />}
      </ProgressPanel>
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

const isLater = (update: Progress | null, upload?: Upload) => update !== null && (!upload || update.startedAt > upload.startedAt);

/** 마지막에 올리거나 업데이트한 것이 어디까지 됐는지와 그 커밋 */
export function latestOf([upload]: Upload[], update: Progress | null) {
  if (update && isLater(update, upload)) return { status: updateStatus(update), sha: update.sha };
  if (!upload) return undefined;
  return { status: statusOf(upload, upload.items.find(({ isPrivate }) => !isPrivate) ?? upload.items[0]), sha: upload.sha };
}

type ProgressDockProps = Pick<UploadProgressProps, "publisher" | "updater" | "changes"> & { /** 진행 상황을 스스로 보이는 화면이다 */ hasOwn: boolean; children: ReactNode };

/** 올리거나 업데이트한 뒤 다른 화면으로 옮겨도 진행 상황이 아래에 남는다. 휴대폰에서는 화면을 가려 변경 사항에서만 연다 */
export function ProgressDock({ publisher, updater, changes, hasOwn, children }: ProgressDockProps) {
  const latest = latestOf(publisher.shown, updater.shown);
  const isShown = useIsDesktop() && !hasOwn && latest !== undefined;
  return (
    <ProgressContext value={isShown ? { status: latest.status } : undefined}>
      <div className={isShown ? "contents [--progress-space:var(--terminal-space)]" : "contents"}>{children}</div>
      {/* 여기서 지우면 창과 다시 여는 버튼까지 사라진다. 지우기는 변경 사항에서 한다 */}
      {isShown && <UploadProgress publisher={publisher} updater={updater} changes={changes} canClear={false} className="fixed right-0 bottom-status left-side z-20 transition-[left] duration-200" />}
    </ProgressContext>
  );
}

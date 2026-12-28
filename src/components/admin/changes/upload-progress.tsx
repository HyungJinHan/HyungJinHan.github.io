"use client";

import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useIsDesktop } from "@/hooks/use-media";
import type { usePublish } from "@/hooks/use-publish";
import type { Change } from "@/lib/admin/changes";
import { findRevertible, type Upload } from "@/lib/admin/uploads";
import { ConfirmDialog, type Confirm } from "../confirm-dialog";
import { ProgressContext, ProgressPanel } from "./progress-panel";
import { PublishSteps } from "./publish-steps";
import { statusOf } from "./upload-row";

type UploadProgressProps = {
  publisher: ReturnType<typeof usePublish>;
  changes: Change[];
  /** 올리는 버튼에 적힌 말. 올린 것이 없을 때 보인다 */
  action?: string;
  /** 화면을 지울 수 있는 자리다 */
  canClear?: boolean;
  className?: string;
};

/** 올린 것의 진행 상황 */
export function UploadProgress({ publisher: { uploads, shown, isSaving, revert, clear }, changes, action = "", canClear = true, className }: UploadProgressProps) {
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
  return (
    <>
      <ProgressPanel onClear={canClear ? clear : undefined} className={className}>
        <PublishSteps uploads={shown} action={action} onRevert={revertible && { upload: revertible.upload, run: askRevert }} />
      </ProgressPanel>
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}

/** 마지막에 올린 것이 어디까지 됐는지 */
export function latestStatus([latest]: Upload[]) {
  return latest && statusOf(latest, latest.items.find(({ isPrivate }) => !isPrivate) ?? latest.items[0]);
}

type ProgressDockProps = Pick<UploadProgressProps, "publisher" | "changes"> & { /** 진행 상황을 스스로 보이는 화면이다 */ hasOwn: boolean; children: ReactNode };

/** 올린 뒤 다른 화면으로 옮겨도 진행 상황이 아래에 남는다. 휴대폰에서는 화면을 가려 변경 사항에서만 연다 */
export function ProgressDock({ publisher, changes, hasOwn, children }: ProgressDockProps) {
  const isShown = useIsDesktop() && !hasOwn && publisher.shown.length > 0;
  return (
    <ProgressContext value={isShown ? { status: latestStatus(publisher.shown) } : undefined}>
      <div className={isShown ? "contents [--progress-space:var(--terminal-space)]" : "contents"}>{children}</div>
      {/* 여기서 지우면 창과 다시 여는 버튼까지 사라진다. 지우기는 변경 사항에서 한다 */}
      {isShown && <UploadProgress publisher={publisher} changes={changes} canClear={false} className="fixed right-0 bottom-status left-side z-20 transition-[left] duration-200" />}
    </ProgressContext>
  );
}

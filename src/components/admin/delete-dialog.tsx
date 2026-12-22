"use client";

import { AlertDialog } from "radix-ui";
import { buttonStyle } from "@/components/ui/button";
import { draftStore } from "@/lib/admin/drafts";
import { photoStore } from "@/lib/admin/photos/store";
import type { Row } from "@/lib/admin/rows";
import { cn } from "@/lib/utils";

/** GitHub 에 올린 적 없는 글을 지운다 */
export function DeleteDialog({ row, onClose }: { row: Row | null; onClose: () => void }) {
  const remove = () => {
    if (!row) return;
    draftStore.remove(row.id);
    // 지우지 못한 사진은 다음에 열 때 치운다
    photoStore.removeOf(row.id).catch(() => {});
  };
  return (
    <AlertDialog.Root open={row !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5 data-[state=open]:animate-fade-in">
          <AlertDialog.Content className="w-full max-w-[400px] rounded-lg border border-field-line bg-widget p-5 text-text shadow-[0_8px_28px_rgb(0_0_0/.4)] outline-none data-[state=open]:animate-pop-in">
            <AlertDialog.Title className="font-bold text-text-strong">«{row?.title}» 글을 삭제할까요?</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 mb-[18px] text-sm leading-relaxed">
              아직 올리지 않은 글이라 이 브라우저에서 바로 지워지고 되살릴 수 없습니다.
            </AlertDialog.Description>
            <div className="flex justify-end gap-2">
              <AlertDialog.Cancel className={cn(buttonStyle("outline"), "h-11 text-sm")}>취소</AlertDialog.Cancel>
              <AlertDialog.Action onClick={remove} className={cn(buttonStyle(), "h-11 bg-danger text-sm")}>
                삭제
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Overlay>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

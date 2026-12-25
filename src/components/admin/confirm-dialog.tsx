"use client";

import { AlertDialog } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { buttonStyle } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Confirm = { title: string; description: string; /** 설명 아래에 더 보일 것 */ detail?: ReactNode; action: string; run: () => void };

/** 되돌릴 수 없는 일을 하기 전에 묻는다 */
export const ConfirmDialog = ({ confirm, onClose }: { confirm: Confirm | null; onClose: () => void }) => {
  const { t } = useTranslation();
  return (
    <AlertDialog.Root open={confirm !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5 data-[state=open]:animate-fade-in">
          <AlertDialog.Content className="flex max-h-[92dvh] w-full max-w-[400px] flex-col rounded-lg border border-field-line bg-widget p-5 text-text shadow-[0_8px_28px_rgb(0_0_0/.4)] outline-none data-[state=open]:animate-pop-in">
            <AlertDialog.Title className="font-bold text-text-strong">{confirm?.title}</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 mb-[18px] text-sm leading-relaxed">{confirm?.description}</AlertDialog.Description>
            {confirm?.detail && <div className="-mt-1 mb-[18px] min-h-0 overflow-y-auto">{confirm.detail}</div>}
            <div className={cn("flex shrink-0 justify-end gap-2", confirm?.detail && "max-lg:*:flex-1")}>
              <AlertDialog.Cancel className={cn(buttonStyle("outline"), "h-11 text-sm")}>{t("취소")}</AlertDialog.Cancel>
              <AlertDialog.Action onClick={confirm?.run} className={cn(buttonStyle(), "h-11 bg-danger text-sm")}>
                {confirm?.action}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Overlay>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

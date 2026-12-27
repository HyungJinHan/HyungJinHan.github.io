"use client";

import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { buttonStyle } from "@/components/ui/button";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

export type Confirm = { title: string; description: string; /** 설명 아래에 더 보일 것 */ detail?: ReactNode; action: string; run: () => void };

/** 되돌릴 수 없는 일을 하기 전에 묻는다 */
export const ConfirmDialog = ({ confirm, onClose }: { confirm: Confirm | null; onClose: () => void }) => {
  const { t } = useTranslation();
  return (
    <Modal isAlert open={confirm !== null} title={confirm?.title} onClose={onClose}>
      <ModalBody>
        <Dialog.Description>{confirm?.description}</Dialog.Description>
        {confirm?.detail && <div className="mt-3.5">{confirm.detail}</div>}
      </ModalBody>
      <ModalActions>
        <Dialog.Close className={buttonStyle("outline")}>{t("취소")}</Dialog.Close>
        <Dialog.Close onClick={confirm?.run} className={cn(buttonStyle(), "bg-danger")}>
          {confirm?.action}
        </Dialog.Close>
      </ModalActions>
    </Modal>
  );
};

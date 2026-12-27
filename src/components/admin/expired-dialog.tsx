"use client";

import { Dialog } from "radix-ui";
import { useTranslation } from "react-i18next";
import { GitHubIcon, Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { Modal, ModalActions, ModalBody } from "@/components/ui/modal";

/** 쓰는 도중에 로그인이 끝났다 */
export const ExpiredDialog = ({ open, onLogin, onClose }: { open: boolean; onLogin: () => void; onClose: () => void }) => {
  const { t } = useTranslation();
  return (
    <Modal isAlert open={open} title={t("로그인이 만료됐습니다")} onClose={onClose}>
      <ModalBody>
        <p className="mb-2 flex items-center gap-2 text-code">
          <Icon name="check" size={16} />
          {t("쓰던 글은 이 브라우저에 저장돼 있습니다")}
        </p>
        <Dialog.Description>{t("다시 로그인하면 쓰던 자리로 돌아옵니다.")}</Dialog.Description>
      </ModalBody>
      <ModalActions>
        <Dialog.Close className={buttonStyle("outline")}>{t("나중에")}</Dialog.Close>
        <button type="button" onClick={onLogin} className={buttonStyle()}>
          <GitHubIcon />
          {t("GitHub로 로그인")}
        </button>
      </ModalActions>
    </Modal>
  );
};

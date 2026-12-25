"use client";

import { AlertDialog } from "radix-ui";
import { useTranslation } from "react-i18next";
import { GitHubIcon, Icon } from "@/components/icons";
import { buttonStyle } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** 쓰는 도중에 로그인이 끝났다 */
export const ExpiredDialog = ({ open, onLogin, onClose }: { open: boolean; onLogin: () => void; onClose: () => void }) => {
  const { t } = useTranslation();
  return (
    <AlertDialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-5 data-[state=open]:animate-fade-in">
          <AlertDialog.Content className="w-full max-w-[330px] rounded-lg border border-field-line bg-widget p-[22px] text-sm text-text shadow-[0_8px_28px_rgb(0_0_0/.4)] outline-none data-[state=open]:animate-pop-in lg:max-w-[420px]">
            <AlertDialog.Title className="text-[17px] font-bold text-text-strong">{t("로그인이 만료됐습니다")}</AlertDialog.Title>
            <p className="my-3 flex items-center gap-2 text-code">
              <Icon name="check" size={16} />
              {t("쓰던 글은 이 브라우저에 저장돼 있습니다")}
            </p>
            <AlertDialog.Description className="mb-5 leading-relaxed">{t("다시 로그인하면 쓰던 자리로 돌아옵니다.")}</AlertDialog.Description>
            <div className="flex justify-end gap-2">
              <AlertDialog.Cancel className={cn(buttonStyle("outline"), "lg:h-[34px]")}>{t("나중에")}</AlertDialog.Cancel>
              <button type="button" onClick={onLogin} className={buttonStyle()}>
                <GitHubIcon />
                {t("GitHub로 로그인")}
              </button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Overlay>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

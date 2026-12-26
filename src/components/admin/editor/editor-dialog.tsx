"use client";

import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useIsDesktop } from "@/hooks/use-media";
import { useVisibleArea } from "@/hooks/use-visible-area";
import { cn } from "@/lib/utils";

type EditorDialogProps = {
  open: boolean;
  title: string;
  className?: string;
  onClose: () => void;
  /** 창이 닫히고 초점을 옮길 수 있게 된 다음 */
  onClosed: () => void;
  children: ReactNode;
};

/** 본문에 넣을 것을 고르는 창. PC 는 가운데 창, 휴대폰은 화면 전체 */
export function EditorDialog({ open, title, className, onClose, onClosed, children }: EditorDialogProps) {
  const { t } = useTranslation();
  const area = useVisibleArea(!useIsDesktop());
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center data-[state=open]:animate-fade-in lg:bg-black/50 lg:p-5">
          <Dialog.Content
            aria-describedby={undefined}
            style={area}
            // 첫 단추인 닫기가 골라진 채로 열리지 않게 한다
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              (event.currentTarget as HTMLElement).focus();
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              onClosed();
            }}
            // 쓰던 것이 바깥을 잘못 눌러 사라지지 않게 한다
            onInteractOutside={(event) => event.preventDefault()}
            className={cn(
              "flex flex-col overflow-hidden bg-editor text-text outline-none max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:h-dvh lg:max-h-[min(640px,100%)] lg:w-[660px] lg:rounded-lg lg:border lg:border-field-line lg:bg-widget lg:shadow-[0_8px_28px_rgb(0_0_0/.4)] lg:data-[state=open]:animate-pop-in",
              className,
            )}
          >
            <div className="flex shrink-0 items-center px-safe max-lg:border-b max-lg:bg-shell max-lg:pt-[env(safe-area-inset-top)] lg:pr-1 lg:pl-5">
              <span className="order-last w-12 lg:hidden" />
              <Dialog.Title className="flex-1 font-medium text-text-strong max-lg:text-center lg:text-base lg:font-bold">{title}</Dialog.Title>
              <Dialog.Close
                aria-label={t("닫기")}
                className="flex size-12 items-center justify-center text-text-dim transition-colors hover:text-text-strong max-lg:order-first"
              >
                <Icon name="close" size={16} />
              </Dialog.Close>
            </div>
            {children}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

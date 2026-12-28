"use client";

import { Dialog } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { cn } from "@/lib/utils";

type ModalProps = Pick<ComponentProps<typeof Dialog.Content>, "style" | "className"> & {
  open: boolean;
  title?: string;
  /** 되돌릴 수 없는 일을 묻거나 꼭 알려야 할 때. 바깥을 눌러도 닫히지 않는다 */
  isAlert?: boolean;
  /** 휴대폰에서 화면 전체를 쓴다. 쓰던 것이 사라지지 않게 바깥을 눌러도 닫히지 않는다 */
  isFull?: boolean;
  onClose: () => void;
  /** 창이 닫히고 초점을 옮길 수 있게 된 다음 */
  onClosed?: () => void;
  children: ReactNode;
};

const FULL =
  "max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:h-dvh max-lg:max-h-none max-lg:max-w-none max-lg:rounded-none max-lg:border-0 max-lg:bg-editor max-lg:shadow-none max-lg:data-[state=open]:animate-none";

/** 가운데 창. 윗줄, 여백, 버튼 줄이 모두 같고 너비만 다르다 */
export function Modal({ open, title, isAlert, isFull, style, className, onClose, onClosed, children }: ModalProps) {
  const { t } = useTranslation();
  useBackToClose(open, onClose);
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className={cn("fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5 data-[state=open]:animate-fade-in", isAlert && "z-[60]", isFull && "max-lg:bg-transparent max-lg:p-0")}>
          <Dialog.Content
            {...(isAlert ? { role: "alertdialog" } : { "aria-describedby": undefined })}
            style={style}
            // 첫 단추인 닫기가 골라진 채로 열리지 않게 한다
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              (event.currentTarget as HTMLElement).focus();
            }}
            onCloseAutoFocus={
              onClosed &&
              ((event) => {
                event.preventDefault();
                onClosed();
              })
            }
            onInteractOutside={(event) => (isAlert || isFull) && event.preventDefault()}
            className={cn(
              "flex max-h-full w-full max-w-[420px] flex-col overflow-hidden rounded-lg border border-field-line bg-widget text-text shadow-[0_8px_28px_rgb(0_0_0/.4)] outline-none data-[state=open]:animate-pop-in",
              isFull && FULL,
              className,
            )}
          >
            <div className={cn("flex shrink-0 items-start pr-1 pl-5", isFull && "max-lg:border-b max-lg:bg-shell max-lg:px-safe max-lg:pt-[env(safe-area-inset-top)]")}>
              {isFull && <span className="order-last w-12 lg:hidden" />}
              <Dialog.Title className={cn("min-w-0 flex-1 py-3 font-bold text-text-strong", isFull && "max-lg:text-center max-lg:font-medium")}>{title}</Dialog.Title>
              <Dialog.Close aria-label={t("닫기")} className={cn("flex size-12 shrink-0 items-center justify-center text-text-dim transition-colors hover:text-text-strong", isFull && "max-lg:order-first")}>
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

/** 창의 본문. 길면 이 안에서만 내려간다 */
export const ModalBody = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-0.5 pb-[18px] text-sm leading-relaxed", className)}>{children}</div>
);

/** 창의 맨 아래 버튼 줄 */
export const ModalActions = ({ isFull, children }: { isFull?: boolean; children: ReactNode }) => (
  <div className={cn("flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-5 py-3 whitespace-nowrap max-lg:*:px-3", isFull && "max-lg:bg-shell max-lg:px-4 max-lg:pt-2.5 max-lg:pb-[calc(10px+env(safe-area-inset-bottom))]")}>{children}</div>
);

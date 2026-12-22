"use client";

import { Dialog } from "radix-ui";
import type { ComponentProps } from "react";
import { Icon } from "@/components/icons";
import { useIsDesktop } from "@/hooks/use-media";
import { useVisibleArea } from "@/hooks/use-visible-area";
import { PhotoPicker } from "./photo-picker";
import type { PhotoRequest } from "./types";

const TITLES: Record<PhotoRequest["for"], string> = { body: "이미지 · 영상 넣기", cover: "대표 이미지", edit: "이미지 꾸미기" };

type PhotoDialogProps = Omit<ComponentProps<typeof PhotoPicker>, "request"> & {
  request: PhotoRequest | null;
  /** 창이 닫히고 초점을 옮길 수 있게 된 다음 */
  onClosed: () => void;
};

/** PC 는 가운데 창, 휴대폰은 화면 전체 */
export function PhotoDialog({ request, onClosed, ...props }: PhotoDialogProps) {
  const area = useVisibleArea(!useIsDesktop());
  return (
    <Dialog.Root open={request !== null} onOpenChange={(open) => !open && props.onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center data-[state=open]:animate-fade-in lg:bg-black/50 lg:p-5">
          {request && (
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
              className="flex flex-col overflow-hidden bg-editor text-text outline-none max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:h-dvh lg:max-h-[min(640px,100%)] lg:w-[660px] lg:rounded-lg lg:border lg:border-field-line lg:bg-widget lg:shadow-[0_8px_28px_rgb(0_0_0/.4)] lg:data-[state=open]:animate-pop-in"
            >
              <div className="flex shrink-0 items-center px-safe max-lg:border-b max-lg:bg-shell max-lg:pt-[env(safe-area-inset-top)] lg:pr-1 lg:pl-5">
                <span className="w-12 lg:hidden" />
                <Dialog.Title className="flex-1 font-medium text-text-strong max-lg:text-center lg:text-base lg:font-bold">
                  {TITLES[request.for]}
                </Dialog.Title>
                <Dialog.Close
                  aria-label="닫기"
                  className="flex size-12 items-center justify-center text-text-dim transition-colors hover:text-text-strong max-lg:order-first"
                >
                  <Icon name="close" size={16} />
                </Dialog.Close>
              </div>
              <PhotoPicker request={request} {...props} />
            </Dialog.Content>
          )}
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

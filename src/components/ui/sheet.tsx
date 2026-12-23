"use client";

import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { keepForPanelButtons } from "@/components/editor/shell-context";
import { cn } from "@/lib/utils";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  side: "left" | "bottom";
  title: string;
  /** 아래 메뉴까지 덮는다 */
  coversNav?: boolean;
  children: ReactNode;
};

/** 휴대폰에서 옆이나 아래 메뉴 위로 밀려 나오는 창 */
export function Sheet({ open, onOpenChange, side, title, coversNav, children }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
        <Dialog.Content
          aria-describedby={undefined}
          onInteractOutside={keepForPanelButtons}
          className={cn(
            "fixed flex flex-col overflow-hidden border-line bg-shell text-text outline-none",
            side === "left" &&
              "inset-y-0 left-0 z-50 w-80 max-w-[85vw] border-r pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] data-[state=closed]:animate-slide-out-left data-[state=open]:animate-slide-in-left",
            side === "bottom" &&
              "inset-x-0 rounded-t-2xl border-t px-safe data-[state=closed]:animate-slide-out-bottom data-[state=open]:animate-slide-in-bottom",
            side === "bottom" && (coversNav ? "bottom-0 z-50 max-h-dvh pb-[env(safe-area-inset-bottom)]" : "bottom-nav z-40 max-h-[52dvh]"),
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

"use client";

import { Popover } from "radix-ui";
import { useState, type ReactNode } from "react";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { cn } from "@/lib/utils";
import { Tip } from "./tip";

/** 떠 있는 창의 모양 */
export const POPOVER =
  "z-50 rounded-lg border border-field-line bg-widget text-text shadow-[0_4px_16px_rgb(0_0_0/.3)] outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in";

type MenuProps = {
  /** 화면 낭독기가 읽는 이름 */
  label: string;
  /** 왼쪽 메뉴에서 마우스를 올렸을 때 보이는 이름. 없으면 label */
  tip?: string;
  side: "right" | "bottom";
  className: string;
  icon: ReactNode;
  width?: string;
  children: ReactNode;
};

/** 아이콘을 누르면 옆이나 아래에 열리는 작은 창 */
export function Menu({ label, tip = label, side, className, icon, width = "w-[272px]", children }: MenuProps) {
  const [open, setOpen] = useState(false);
  useBackToClose(open, () => setOpen(false));
  const trigger = (
    <Popover.Trigger aria-label={label} className={className}>
      {icon}
    </Popover.Trigger>
  );
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      {side === "right" ? <Tip label={tip}>{trigger}</Tip> : trigger}
      <Popover.Portal>
        <Popover.Content
          aria-label={label}
          side={side}
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className={cn(POPOVER, "max-h-(--radix-popover-content-available-height) overflow-y-auto p-1.5", width)}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

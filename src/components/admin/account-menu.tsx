"use client";

import { Popover } from "radix-ui";
import { Avatar } from "@/components/ui/avatar";
import { Tip } from "@/components/ui/tip";

export type Account = { login: string; onLogout: () => void };

type AccountMenuProps = Account & { side: "right" | "bottom"; className: string; imageClass: string };

export function AccountMenu({ login, onLogout, side, className, imageClass }: AccountMenuProps) {
  const trigger = (
    <Popover.Trigger aria-label="로그인 정보" className={className}>
      <Avatar className={imageClass} />
    </Popover.Trigger>
  );
  return (
    <Popover.Root>
      {side === "right" ? <Tip label="로그인 정보">{trigger}</Tip> : trigger}
      <Popover.Portal>
        <Popover.Content
          side={side}
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 w-[272px] rounded-lg border border-field-line bg-widget p-1.5 text-text shadow-[0_4px_16px_rgb(0_0_0/.3)] outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in"
        >
          <div className="mb-1.5 flex items-center gap-3 border-b px-2.5 pt-2 pb-3">
            <Avatar className="size-11 border border-field-line" />
            <div className="text-[15px] lg:text-xs">
              <div className="text-[17px] font-bold text-text-strong lg:text-sm">{login}</div>
              <div className="text-text-dim">GitHub로 로그인됨</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-12 w-full items-center rounded px-2.5 text-base transition-colors hover:bg-hover active:bg-selected lg:h-[34px] lg:text-[13px]"
          >
            로그아웃
          </button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

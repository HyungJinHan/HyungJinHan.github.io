"use client";

import { Popover } from "radix-ui";
import { site } from "@/config/site";

export type Account = { login: string; onLogout: () => void };

type AccountMenuProps = Account & { side: "right" | "bottom"; className: string; imageSize: number };

export function AccountMenu({ login, onLogout, side, className, imageSize }: AccountMenuProps) {
  return (
    <Popover.Root>
      <Popover.Trigger aria-label="로그인 정보" title="로그인 정보" className={className}>
        <img src={site.avatar} alt="" width={imageSize} height={imageSize} className="rounded-full bg-white" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side={side}
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className="z-50 w-[272px] rounded-lg border border-field-line bg-widget p-1.5 text-text shadow-[0_4px_16px_rgb(0_0_0/.3)] outline-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in"
        >
          <div className="mb-1.5 flex items-center gap-3 border-b px-2.5 pt-2 pb-3">
            <img src={site.avatar} alt="" width={44} height={44} className="rounded-full border border-field-line bg-white" />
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

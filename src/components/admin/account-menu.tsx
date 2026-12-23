"use client";

import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { isDemo } from "@/lib/admin/demo";

export type Account = { login: string; onLogout: () => void };

type AccountMenuProps = Account & { side: "right" | "bottom"; className: string; imageClass: string };

export function AccountMenu({ login, onLogout, side, className, imageClass }: AccountMenuProps) {
  return (
    <Menu label="로그인 정보" side={side} className={className} icon={<Avatar className={imageClass} />}>
      <div className="mb-1.5 flex items-center gap-3 border-b px-2.5 pt-2 pb-3">
        <Avatar className="size-11 border border-field-line" />
        <div className="text-[15px] lg:text-xs">
          <div className="text-[17px] font-bold text-text-strong lg:text-sm">{login}</div>
          <div className="text-text-dim">{isDemo ? "로컬에서 둘러보는 중" : "GitHub로 로그인됨"}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="flex h-12 w-full items-center rounded px-2.5 text-base transition-colors hover:bg-hover active:bg-selected lg:h-[34px] lg:text-[13px]"
      >
        {isDemo ? "체험 끝내기" : "로그아웃"}
      </button>
    </Menu>
  );
}

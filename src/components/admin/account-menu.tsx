"use client";

import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { MenuProfile } from "@/components/ui/menu-profile";
import { isDemo } from "@/lib/admin/demo";

export type Account = { login: string; onLogout: () => void };

type AccountMenuProps = Account & { side: "right" | "bottom"; className: string; imageClass: string };

export function AccountMenu({ login, onLogout, side, className, imageClass }: AccountMenuProps) {
  return (
    <Menu label="로그인 정보" side={side} className={className} icon={<Avatar className={imageClass} />}>
      <MenuProfile name={login} detail={isDemo ? "로컬에서 둘러보는 중" : "GitHub로 로그인됨"} />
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

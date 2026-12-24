"use client";

import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/ui/avatar";
import { Menu } from "@/components/ui/menu";
import { MenuProfile } from "@/components/ui/menu-profile";
import { isDemo, isSiteDemo } from "@/lib/admin/demo";

export type Account = { login: string; onLogout: () => void };

type AccountMenuProps = Account & { side: "right" | "bottom"; className: string; imageClass: string };

export function AccountMenu({ login, onLogout, side, className, imageClass }: AccountMenuProps) {
  const { t } = useTranslation();
  return (
    <Menu label={t("로그인 정보")} side={side} className={className} icon={<Avatar className={imageClass} />}>
      <MenuProfile name={login} detail={isDemo ? (isSiteDemo ? t("로그인하지 않고 둘러보는 중") : t("로컬에서 둘러보는 중")) : t("GitHub로 로그인됨")} />
      <button
        type="button"
        onClick={onLogout}
        className="flex h-12 w-full items-center rounded px-2.5 text-base transition-colors hover:bg-hover active:bg-selected lg:h-[34px] lg:text-[13px]"
      >
        {isDemo ? t("체험 끝내기") : t("로그아웃")}
      </button>
    </Menu>
  );
}

"use client";

import type { ReactNode, Ref } from "react";
import { useTranslation } from "react-i18next";
import { TOP_ITEM, TopBar } from "@/components/editor/top-bar";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";
import { AccountMenu, type Account } from "./account-menu";
import { BLOG } from "./admin-shell";
import { AdminGear } from "./news/help-menu";

type AdminBarProps = {
  ref?: Ref<HTMLDivElement>;
  account: Account;
  title: string;
  /** 제목을 화면의 큰 제목으로 쓸 때 */
  as?: "h1";
  className?: string;
  /** 다른 화면 안에서 연 화면이면 «블로그 보기» 자리에 두는 뒤로 가기 */
  back?: ReactNode;
  /** 그 화면에서만 쓰는 버튼 */
  action?: ReactNode;
  children?: ReactNode;
};

/** 휴대폰의 글 관리 맨 윗줄. 어느 화면에서나 같은 자리에 같은 버튼을 둔다 */
export function AdminBar({ account, back, action, ...props }: AdminBarProps) {
  const { t } = useTranslation();
  return (
    <TopBar
      {...props}
      left={
        back || (
          <a {...BLOG} aria-label={t("블로그 보기")} className={TOP_ITEM}>
            <Icon name="external" size={19} />
          </a>
        )
      }
      right={
        <>
          {action}
          <AccountMenu {...account} side="bottom" className={cn(TOP_ITEM, "w-11")} imageClass="size-5" />
          <AdminGear className={cn(TOP_ITEM, "mr-0.5 w-11")} />
        </>
      }
    />
  );
}

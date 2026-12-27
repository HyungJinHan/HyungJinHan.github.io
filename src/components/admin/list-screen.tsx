"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { AccountMenu, type Account } from "./account-menu";
import { DemoBar } from "./demo-badge";
import { MobileNav } from "./mobile-nav";
import { HelpSheet } from "./news/help-menu";

type ListScreenProps = { account: Account; onNew?: () => void; /** 만든 틀이 없을 때만 준다. 있으면 «새 글 쓰기»의 창에서 만든다 */ onStarter?: () => void; changeCount?: number; isLoading?: boolean; children: ReactNode };

/** 글 목록을 둘러싼 탭과 휴대폰의 위아래 메뉴 */
export const ListScreen = ({ account, onNew, onStarter, changeCount, isLoading, children }: ListScreenProps) => {
  const { t } = useTranslation();
  return (
    <>
      <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
        <div className="flex h-12 items-center">
          <AccountMenu {...account} side="bottom" className="flex size-12 items-center justify-center" imageClass="size-5" />
          <HelpSheet className="flex size-12 items-center justify-center text-text-dim" />
          <span className="flex-1 truncate text-center font-medium text-text-strong">{t("글 목록")}</span>
          {onStarter ? (
            <button type="button" aria-label={t("틀 만들기")} onClick={onStarter} className="flex size-12 items-center justify-center text-text-dim">
              <Icon name="copy" size={19} />
            </button>
          ) : (
            <span className="w-12" />
          )}
          {onNew ? (
            <button type="button" aria-label={t("새 글 쓰기")} onClick={onNew} className="flex size-12 items-center justify-center text-link">
              <Icon name="plus" size={22} />
            </button>
          ) : (
            <span className="w-12" />
          )}
        </div>
        <DemoBar />
      </div>
      <div className="px-safe pb-nav lg:pt-title lg:pb-status lg:pl-12">
        <div className="sticky top-title z-10 hidden h-tabs bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
          <div className="flex items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
            <Icon name="list" size={14} />{t("글 목록")}
          </div>
        </div>
        {isLoading && <div aria-hidden="true" className="progress" />}
        <main>{children}</main>
      </div>
      <MobileNav screen="list" changeCount={changeCount} />
    </>
  );
};

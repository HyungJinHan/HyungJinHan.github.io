"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { FileTab, TabBar } from "@/components/editor/tab-bar";
import { TOP_ITEM, TopBar, TopSpace } from "@/components/editor/top-bar";
import { Icon } from "@/components/icons";
import { cn } from "@/lib/utils";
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
      <TopBar
        title={t("글 목록")}
        left={
          <>
            <AccountMenu {...account} side="bottom" className={TOP_ITEM} imageClass="size-5" />
            <HelpSheet className={TOP_ITEM} />
          </>
        }
        right={
          <>
            {onStarter ? (
              <button type="button" aria-label={t("틀 만들기")} onClick={onStarter} className={TOP_ITEM}>
                <Icon name="copy" size={19} />
              </button>
            ) : (
              <TopSpace />
            )}
            {onNew ? (
              <button type="button" aria-label={t("새 글 쓰기")} onClick={onNew} className={cn(TOP_ITEM, "text-link")}>
                <Icon name="plus" size={22} />
              </button>
            ) : (
              <TopSpace />
            )}
          </>
        }
      >
        <DemoBar />
      </TopBar>
      <div className="px-safe pb-nav transition-[padding] duration-200 lg:pt-title lg:pb-status lg:pl-side">
        <TabBar className="sticky top-title z-10">
          <FileTab icon={<Icon name="list" size={14} />} title={t("글 목록")} />
        </TabBar>
        {isLoading && <div aria-hidden="true" className="progress" />}
        <main>{children}</main>
      </div>
      <MobileNav screen="list" changeCount={changeCount} />
    </>
  );
};

"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { BOTTOM_ITEM, CURRENT } from "@/components/editor/nav-style";
import { SettingsSheet } from "@/components/editor/settings-sheet";
import { Icon } from "@/components/icons";
import { ABOUT_PATH, BLOG_PATH, changesPath, LIST_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { BLOG, changesLabel } from "./admin-shell";

/** 휴대폰의 아래 메뉴 */
export const MobileNav = ({ screen, changeCount = 0 }: { screen: "list" | "changes" | "about" | "blog" | "contact"; changeCount?: number }) => {
  const { t } = useTranslation();
  return (
    <nav aria-label={t("아래 메뉴")} className="fixed inset-x-0 bottom-0 z-20 flex h-nav items-start border-t bg-shell px-safe lg:hidden">
      <a href={LIST_PATH} aria-current={screen === "list" ? "page" : undefined} className={cn(BOTTOM_ITEM, screen === "list" && CURRENT)}>
        <Icon name="list" size={21} />{t("글 목록")}
      </a>
      <a
        href={changesPath()}
        aria-label={changesLabel(changeCount)}
        aria-current={screen === "changes" ? "page" : undefined}
        className={cn(BOTTOM_ITEM, screen === "changes" && CURRENT)}
      >
        <Icon name="branch" size={21} />
        <span>{t("변경 사항")}{changeCount > 0 && ` ${changeCount}`}</span>
      </a>
      <a href={ABOUT_PATH} aria-current={screen === "about" ? "page" : undefined} className={cn(BOTTOM_ITEM, screen === "about" && CURRENT)}>
        <Icon name="info" size={21} />
        {t("정보")}
      </a>
      <a {...BLOG} className={BOTTOM_ITEM}>
        <Icon name="home" size={21} />
        {t("블로그")}
      </a>
      <SettingsButton isCurrent={screen === "blog"} />
    </nav>
  );
};

/** 블로그 전체의 설정과, 이 휴대폰에서만 바뀌는 설정을 한곳에 둔다 */
function SettingsButton({ isCurrent }: { isCurrent: boolean }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className={cn(BOTTOM_ITEM, isCurrent && CURRENT)}>
        <Icon name="settings" size={21} />
        {t("설정")}
      </button>
      <SettingsSheet
        open={isOpen}
        onOpenChange={setIsOpen}
        head={
          <>
            <a href={BLOG_PATH} onClick={() => setIsOpen(false)} className="flex h-16 items-center gap-3 border-b px-4 active:bg-selected">
              <Icon name="sliders" size={20} className="text-text-dim" />
              <span>
                <span className="block text-base text-text-strong">{t("블로그 설정")}</span>
                <span className="block text-[13px] text-text-dim">{t("제목, 언어, 댓글, 광고 · 모든 방문자에게 적용")}</span>
              </span>
            </a>
            <p className="flex h-8 items-end px-4 text-[13px] text-text-dim">{t("이 휴대폰에서만 바뀌는 것")}</p>
          </>
        }
        headHeight={96}
      />
    </>
  );
}

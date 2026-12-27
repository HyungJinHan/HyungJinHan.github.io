"use client";

import { useState, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { BottomButton, BottomLink, BottomMenu } from "@/components/editor/bottom-menu";
import { SettingsSheet } from "@/components/editor/settings-sheet";
import { Icon } from "@/components/icons";
import { ABOUT_PATH, BLOG_PATH, changesPath, LIST_PATH } from "@/lib/admin/route";
import { BLOG, changesLabel } from "./admin-shell";

/** 휴대폰의 아래 메뉴 */
export const MobileNav = ({ screen, changeCount = 0 }: { screen: "list" | "changes" | "about" | "blog" | "contact"; changeCount?: number }) => {
  const { t } = useTranslation();
  return (
    <BottomMenu>
      <ScreenLink icon="list" href={LIST_PATH} isCurrent={screen === "list"}>
        {t("글 목록")}
      </ScreenLink>
      <ScreenLink icon="branch" href={changesPath()} aria-label={changesLabel(changeCount)} isCurrent={screen === "changes"}>
        <span>{t("변경 사항")}{changeCount > 0 && ` ${changeCount}`}</span>
      </ScreenLink>
      <ScreenLink icon="info" href={ABOUT_PATH} isCurrent={screen === "about"}>
        {t("정보")}
      </ScreenLink>
      <BottomLink icon="home" {...BLOG}>
        {t("블로그")}
      </BottomLink>
      <SettingsButton isCurrent={screen === "blog"} />
    </BottomMenu>
  );
};

const ScreenLink = (props: ComponentProps<typeof BottomLink>) => <BottomLink aria-current={props.isCurrent ? "page" : undefined} {...props} />;

/** 블로그 전체의 설정과, 이 휴대폰에서만 바뀌는 설정을 한곳에 둔다 */
function SettingsButton({ isCurrent }: { isCurrent: boolean }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <BottomButton icon="settings" aria-expanded={isOpen} onClick={() => setIsOpen(true)} isCurrent={isCurrent}>
        {t("설정")}
      </BottomButton>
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

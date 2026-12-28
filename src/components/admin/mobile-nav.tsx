"use client";

import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { BottomLink, BottomMenu } from "@/components/editor/bottom-menu";
import { ABOUT_PATH, BLOG_PATH, changesPath, LIST_PATH } from "@/lib/admin/route";
import { changesLabel } from "./admin-shell";

/** 휴대폰의 아래 메뉴 */
export const MobileNav = ({ screen, changeCount = 0 }: { screen: "list" | "changes" | "about" | "blog" | "contact" | "releases"; changeCount?: number }) => {
  const { t } = useTranslation();
  return (
    <BottomMenu>
      <ScreenLink icon="list" href={LIST_PATH} isCurrent={screen === "list"}>
        {t("글 목록")}
      </ScreenLink>
      <ScreenLink icon="branch" href={changesPath()} aria-label={changesLabel(changeCount)} isCurrent={screen === "changes"}>
        <span>
          {t("변경 사항")}
          {changeCount > 0 && ` ${changeCount}`}
        </span>
      </ScreenLink>
      <ScreenLink icon="info" href={ABOUT_PATH} isCurrent={screen === "about"}>
        {t("정보")}
      </ScreenLink>
      <ScreenLink icon="sliders" href={BLOG_PATH} isCurrent={screen === "blog"}>
        {t("블로그 설정")}
      </ScreenLink>
    </BottomMenu>
  );
};

const ScreenLink = (props: ComponentProps<typeof BottomLink>) => <BottomLink aria-current={props.isCurrent ? "page" : undefined} {...props} />;

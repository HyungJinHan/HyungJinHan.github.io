"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/icons";
import { SIDE_ITEM } from "@/components/editor/nav-style";
import { SideLink, SideMenu } from "@/components/editor/side-menu";
import { SidebarToggle } from "@/components/editor/sidebar-toggle";
import { SidebarResizer } from "@/components/editor/sidebar-resizer";
import { StatusFrame, StatusLoading } from "@/components/editor/status-frame";
import { WindowButtons } from "@/components/editor/window-buttons";
import { admin } from "@/config/admin";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { useAdminSide } from "@/hooks/use-admin-side";
import { isDemo } from "@/lib/admin/demo";
import { BLOG_PATH, changesPath, LIST_PATH } from "@/lib/admin/route";
import { t } from "@/lib/i18n";
import { CountBadge } from "@/components/ui/count-badge";
import { AccountMenu, type Account } from "./account-menu";
import { BlogSidebar } from "./blog-sidebar";
import { ProgressButton } from "./changes/progress-panel";
import type { Status } from "./changes/step-list";
import { DemoBadge } from "./demo-badge";
import { AdminSettings } from "./news/help-menu";
import { SideToggle } from "./side-toggle";

/** 새 탭으로 연다. 같은 탭에서 열면 블로그의 광고 스크립트가 이 탭에 둔 로그인 정보에 닿을 수 있다 */
export const BLOG = { href: withBase("/"), target: "_blank", rel: "noopener" };

type AdminShellProps = {
  account: Account;
  screen: "list" | "edit" | "changes" | "update" | "about" | "blog" | "contact" | "releases";
  /** 아직 올리지 않은 것의 수 */
  changeCount?: number;
  /** 아래 상태 줄에 보일 것 */
  status: ReactNode;
  /** 진행 상황 창이 있는 화면. 상태 줄에 여닫는 버튼을 둔다 */
  progress?: { status?: Status };
  isLoading?: boolean;
  children: ReactNode;
};

export const changesLabel = (count: number) => (count ? t("변경 사항 {{count}}개", { count }) : t("변경 사항"));

/** 글 관리 화면의 PC 뼈대. 왼쪽 메뉴는 옆 칸에 보일 것을 고르고, 열린 화면은 탭이 알려 준다 */
export function AdminShell({ account, screen, changeCount = 0, status, progress, isLoading, children }: AdminShellProps) {
  const { t } = useTranslation();
  const { side } = useAdminSide();
  // 이 화면들의 왼쪽 칸에는 올릴 것과 버튼이 있어 접지 않는다
  const hasOwnSide = screen === "changes" || screen === "update";
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 hidden h-title items-center justify-center border-b bg-shell text-[13px] text-text-dim lg:flex">
        <WindowButtons />
        {!hasOwnSide && <SidebarToggle />}
        {t("{{title}} 글 관리", { title: site.title })}
        <span className="ml-2.5">
          <DemoBadge />
        </span>
        <a {...BLOG} className="absolute right-[184px] flex h-[26px] items-center gap-1.5 rounded px-2.5 text-text transition-colors hover:bg-hover mac:right-12">
          <Icon name="external" size={14} />
          {t("블로그 보기")}
        </a>
      </header>
      <SideMenu
        foot={
          <>
            <AccountMenu {...account} side="right" className={SIDE_ITEM} imageClass="size-[18px]" />
            <AdminSettings className={SIDE_ITEM} />
          </>
        }
      >
        <SideToggle side="files" icon="files" label={t("글 탐색기")} leaveTo={hasOwnSide ? LIST_PATH : undefined} />
        <nav aria-label={t("메뉴")}>
          <SideLink icon="branch" label={t("변경 사항")} description={changesLabel(changeCount)} href={changesPath()} isCurrent={hasOwnSide}>
            {changeCount > 0 && <CountBadge count={changeCount} />}
          </SideLink>
        </nav>
        <SideToggle side="blog" icon="sliders" label={t("블로그 관리")} leaveTo={hasOwnSide ? BLOG_PATH : undefined} />
      </SideMenu>
      {!hasOwnSide && side === "blog" && <BlogSidebar screen={screen} />}
      {children}
      <SidebarResizer isAlwaysOpen={hasOwnSide} />
      <StatusFrame branch={admin.branch}>
        {progress && <ProgressButton {...progress} />}
        {status}
        {isLoading && <StatusLoading>{isDemo ? t("글을 불러오는 중") : t("GitHub에서 불러오는 중")}</StatusLoading>}
      </StatusFrame>
    </>
  );
}

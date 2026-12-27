"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon, type IconName } from "@/components/icons";
import { ExplorerToggle } from "@/components/editor/explorer-toggle";
import { CURRENT, SIDE_ITEM } from "@/components/editor/nav-style";
import { WindowButtons } from "@/components/editor/window-buttons";
import { Tip, TipArea } from "@/components/ui/tip";
import { admin } from "@/config/admin";
import { withBase } from "@/config/base-path";
import { site } from "@/config/site";
import { isDemo } from "@/lib/admin/demo";
import { ABOUT_PATH, BLOG_PATH, changesPath, LIST_PATH } from "@/lib/admin/route";
import { t } from "@/lib/i18n";
import { CountBadge } from "@/components/ui/count-badge";
import { cn } from "@/lib/utils";
import { AccountMenu, type Account } from "./account-menu";
import { ProgressButton } from "./changes/progress-panel";
import type { Status } from "./changes/step-list";
import { DemoBadge } from "./demo-badge";
import { AdminSettings } from "./news/help-menu";

/** 새 탭으로 연다. 같은 탭에서 열면 블로그의 광고 스크립트가 이 탭에 둔 로그인 정보에 닿을 수 있다 */
export const BLOG = { href: withBase("/"), target: "_blank", rel: "noopener" };

type AdminShellProps = {
  account: Account;
  screen: "list" | "edit" | "changes" | "update" | "about" | "blog" | "contact";
  /** 아직 올리지 않은 것의 수 */
  changeCount?: number;
  /** 목록에서 글 쓰기 메뉴를 누르면 갈 곳 */
  editPath?: string;
  /** 아래 상태 줄에 보일 것 */
  status: ReactNode;
  /** 진행 상황 창이 있는 화면. 상태 줄에 여닫는 버튼을 둔다 */
  progress?: { status?: Status };
  isLoading?: boolean;
  children: ReactNode;
};

export const changesLabel = (count: number) => (count ? t("변경 사항 {{count}}개", { count }) : t("변경 사항"));

/** 글 관리 화면의 PC 뼈대. 메뉴는 화면을 만들 때마다 하나씩 늘린다 */
export function AdminShell({ account, screen, changeCount = 0, editPath, status, progress, isLoading, children }: AdminShellProps) {
  const { t } = useTranslation();
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 hidden h-title items-center justify-center border-b bg-shell text-[13px] text-text-dim lg:flex">
        <WindowButtons />
        {t("{{title}} 글 관리", { title: site.title })}
        <span className="ml-2.5">
          <DemoBadge />
        </span>
        <a {...BLOG} className="absolute right-[146px] flex h-[26px] items-center gap-1.5 rounded px-2.5 text-text transition-colors hover:bg-hover mac:right-2.5">
          <Icon name="external" size={14} />
          {t("블로그 보기")}
        </a>
      </header>
      <TipArea>
        <div className="fixed top-title bottom-status left-0 z-20 hidden w-12 flex-col justify-between border-r bg-shell lg:flex">
          <nav aria-label={t("메뉴")}>
            <SideLink icon="list" label={t("글 목록")} href={LIST_PATH} isCurrent={screen === "list"} />
            {screen === "edit" ? (
              <ExplorerToggle className={CURRENT} />
            ) : (
              editPath && <SideLink icon="files" label={t("글 쓰기")} href={editPath} />
            )}
            <SideLink icon="branch" label={t("변경 사항")} description={changesLabel(changeCount)} href={changesPath()} isCurrent={screen === "changes" || screen === "update"}>
              {changeCount > 0 && <CountBadge count={changeCount} />}
            </SideLink>
            <SideLink icon="info" label={t("정보")} href={ABOUT_PATH} isCurrent={screen === "about"} />
            <SideLink icon="sliders" label={t("블로그 설정")} href={BLOG_PATH} isCurrent={screen === "blog"} />
          </nav>
          <div className="pb-1.5">
            <AccountMenu {...account} side="right" className={SIDE_ITEM} imageClass="size-[18px]" />
            <AdminSettings className={SIDE_ITEM} />
          </div>
        </div>
      </TipArea>
      {children}
      <footer className="fixed inset-x-0 bottom-0 z-20 hidden h-status items-center gap-[18px] border-t bg-shell pr-4 text-xs text-text-dim lg:flex">
        <span aria-hidden="true" className="flex h-status w-[34px] items-center justify-center bg-remote text-white">
          <Icon name="code" size={14} />
        </span>
        <span className="flex items-center gap-[5px]">
          <Icon name="branch" size={13} />
          {admin.branch}
        </span>
        {progress && <ProgressButton {...progress} />}
        {status}
        {isLoading && (
          <span className="flex items-center gap-1.5">
            <Icon name="sync" size={12} className="animate-spin" />
            {isDemo ? t("글을 불러오는 중") : t("GitHub에서 불러오는 중")}
          </span>
        )}
      </footer>
    </>
  );
}

type SideLinkProps = {
  icon: IconName;
  label: string;
  /** 화면을 읽어 주는 말. 없으면 label */
  description?: string;
  href: string;
  isCurrent?: boolean;
  children?: ReactNode;
};

const SideLink = ({ icon, label, description = label, href, isCurrent, children }: SideLinkProps) => (
  <Tip label={label}>
    <a href={href} aria-label={description} aria-current={isCurrent ? "page" : undefined} className={cn(SIDE_ITEM, "relative", isCurrent && CURRENT)}>
      <Icon name={icon} size={22} />
      {children}
    </a>
  </Tip>
);

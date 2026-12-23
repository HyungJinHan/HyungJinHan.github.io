"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { SettingsMenu } from "@/components/editor/settings-menu";
import { WindowButtons } from "@/components/editor/window-buttons";
import { Tip, TipArea } from "@/components/ui/tip";
import { admin } from "@/config/admin";
import { useSetting } from "@/hooks/use-root-data";
import { isDemo } from "@/lib/admin/demo";
import { ABOUT_PATH, changesPath, LIST_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { AccountMenu, type Account } from "./account-menu";
import { DemoBadge } from "./demo-badge";

const SIDE = "flex h-11 w-12 items-center justify-center border-l-2 border-transparent text-text-dim transition-colors hover:text-text-strong";
const ACTIVE = "border-accent text-text-strong";

/** 새 탭으로 연다. 같은 탭에서 열면 블로그의 광고 스크립트가 이 탭에 둔 로그인 정보에 닿을 수 있다 */
export const BLOG = { href: "/", target: "_blank", rel: "noopener" };

type AdminShellProps = {
  account: Account;
  screen: "list" | "edit" | "changes" | "about";
  /** 아직 올리지 않은 것의 수 */
  changeCount?: number;
  /** 목록에서 글 쓰기 메뉴를 누르면 갈 곳 */
  editPath?: string;
  /** 아래 상태 줄에 보일 것 */
  status: ReactNode;
  isLoading?: boolean;
  children: ReactNode;
};

export const changesLabel = (count: number) => (count ? `변경 사항 ${count}개` : "변경 사항");

/** 글 관리 화면의 PC 뼈대. 메뉴는 화면을 만들 때마다 하나씩 늘린다 */
export function AdminShell({ account, screen, changeCount = 0, editPath, status, isLoading, children }: AdminShellProps) {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 hidden h-title items-center justify-center border-b bg-shell text-[13px] text-text-dim lg:flex">
        <WindowButtons />
        {admin.title}
        <span className="ml-2.5">
          <DemoBadge />
        </span>
        <a {...BLOG} className="absolute right-[146px] flex h-[26px] items-center gap-1.5 rounded px-2.5 text-text transition-colors hover:bg-hover mac:right-2.5">
          <Icon name="external" size={14} />
          블로그 보기
        </a>
      </header>
      <TipArea>
        <div className="fixed top-title bottom-status left-0 z-20 hidden w-12 flex-col justify-between border-r bg-shell lg:flex">
          <nav aria-label="메뉴">
            <Tip label="글 목록">
              <a
                href={LIST_PATH}
                aria-label="글 목록"
                aria-current={screen === "list" ? "page" : undefined}
                className={cn(SIDE, screen === "list" && ACTIVE)}
              >
                <Icon name="list" size={22} />
              </a>
            </Tip>
            {screen === "edit" ? (
              <ExplorerToggle />
            ) : (
              editPath && (
                <Tip label="글 쓰기">
                  <a href={editPath} aria-label="글 쓰기" className={SIDE}>
                    <Icon name="files" size={22} />
                  </a>
                </Tip>
              )
            )}
            <Tip label="변경 사항">
              <a
                href={changesPath()}
                aria-label={changesLabel(changeCount)}
                aria-current={screen === "changes" ? "page" : undefined}
                className={cn(SIDE, "relative", screen === "changes" && ACTIVE)}
              >
                <Icon name="branch" size={22} />
                {changeCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none text-white"
                  >
                    {changeCount}
                  </span>
                )}
              </a>
            </Tip>
            <Tip label="정보">
              <a
                href={ABOUT_PATH}
                aria-label="정보"
                aria-current={screen === "about" ? "page" : undefined}
                className={cn(SIDE, screen === "about" && ACTIVE)}
              >
                <Icon name="info" size={22} />
              </a>
            </Tip>
          </nav>
          <div className="pb-1.5">
            <AccountMenu {...account} side="right" className={SIDE} imageClass="size-[18px]" />
            <SettingsMenu className={SIDE} />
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
        {status}
        {isLoading && (
          <span className="flex items-center gap-1.5">
            <Icon name="sync" size={12} className="animate-spin" />
            {isDemo ? "글을" : "GitHub에서"} 불러오는 중
          </span>
        )}
      </footer>
    </>
  );
}

function ExplorerToggle() {
  const [explorer, setExplorer] = useSetting("explorer", "open");
  return (
    <Tip label="글 탐색기">
      <button
        type="button"
        aria-label="글 탐색기 열기/닫기"
        aria-expanded={explorer === "open"}
        onClick={() => setExplorer(explorer === "open" ? "closed" : "open")}
        className={cn(SIDE, ACTIVE)}
      >
        <Icon name="files" size={22} />
      </button>
    </Tip>
  );
}

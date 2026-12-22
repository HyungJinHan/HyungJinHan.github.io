"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { ThemeButton } from "@/components/editor/theme-button";
import { WindowLights } from "@/components/editor/window-lights";
import { admin } from "@/config/admin";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";

const SIDE = "flex h-11 w-12 items-center justify-center border-l-2 border-transparent text-text-dim transition-colors hover:text-text-strong";
const BOTTOM =
  "flex h-(--nav-row) flex-1 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-[11px] text-text-dim short:flex-row short:gap-2";
const ACTIVE = "border-accent text-text-strong";

/** 새 탭으로 연다. 같은 탭에서 열면 블로그의 광고 스크립트가 이 탭에 둔 로그인 정보에 닿을 수 있다 */
const BLOG = { href: "/", target: "_blank", rel: "noopener" };

type AdminShellProps = { login: string; onLogout: () => void; title: string; postCount?: number; isLoading?: boolean; children: ReactNode };

/** 글 관리 화면의 뼈대. 메뉴는 화면을 만들 때마다 하나씩 늘린다 */
export function AdminShell({ login, onLogout, title, postCount, isLoading, children }: AdminShellProps) {
  const account = { login, onLogout };
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 hidden h-title items-center justify-center border-b bg-shell text-[13px] text-text-dim lg:flex">
        <WindowLights />
        {admin.title}
        <a {...BLOG} className="absolute right-2.5 flex h-[26px] items-center gap-1.5 rounded px-2.5 text-text transition-colors hover:bg-hover">
          <Icon name="external" size={14} />
          블로그 보기
        </a>
      </header>
      <div className="fixed top-title bottom-status left-0 z-20 hidden w-12 flex-col justify-between border-r bg-shell lg:flex">
        <nav aria-label="메뉴">
          <a href="#posts" aria-label="글 목록" title="글 목록" aria-current="page" className={cn(SIDE, ACTIVE)}>
            <Icon name="list" size={22} />
          </a>
        </nav>
        <div className="pb-1.5">
          <AccountMenu {...account} side="right" className={SIDE} imageSize={18} />
          <ThemeButton className={SIDE} size={22} />
        </div>
      </div>
      <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
        <div className="flex h-12 items-center">
          <AccountMenu {...account} side="bottom" className="flex size-12 items-center justify-center" imageSize={20} />
          <span className="flex-1 truncate text-center font-medium text-text-strong">{title}</span>
          <span className="w-12" />
        </div>
      </div>
      <div className="px-safe pb-nav lg:pt-title lg:pb-status lg:pl-12">
        <div className="sticky top-title z-10 hidden h-tabs bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
          <div className="flex items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
            <Icon name="list" size={14} />
            {title}
          </div>
        </div>
        {isLoading && <div aria-hidden="true" className="progress" />}
        <main id="posts">{children}</main>
      </div>
      <footer className="fixed inset-x-0 bottom-0 z-20 hidden h-status items-center gap-[18px] border-t bg-shell pr-4 text-xs text-text-dim lg:flex">
        <span aria-hidden="true" className="flex h-status w-[34px] items-center justify-center bg-remote text-white">
          <Icon name="code" size={14} />
        </span>
        <span className="flex items-center gap-[5px]">
          <Icon name="branch" size={13} />
          {admin.branch}
        </span>
        <span>{login} 로그인됨</span>
        {isLoading && (
          <span className="flex items-center gap-1.5">
            <Icon name="sync" size={12} className="animate-spin" />
            GitHub에서 불러오는 중
          </span>
        )}
        {postCount !== undefined && <span className="ml-auto">글 {postCount}개</span>}
      </footer>
      <nav aria-label="아래 메뉴" className="fixed inset-x-0 bottom-0 z-20 flex h-nav items-start border-t bg-shell px-safe lg:hidden">
        <a href="#posts" aria-current="page" className={cn(BOTTOM, ACTIVE)}>
          <Icon name="list" size={21} />
          글 목록
        </a>
        <a {...BLOG} className={BOTTOM}>
          <Icon name="home" size={21} />
          블로그
        </a>
        <ThemeButton className={BOTTOM} size={21} label="테마" />
      </nav>
    </>
  );
}

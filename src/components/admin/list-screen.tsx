"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { ThemeButton } from "@/components/editor/theme-button";
import { cn } from "@/lib/utils";
import { LIST_PATH } from "@/lib/admin/route";
import { AccountMenu, type Account } from "./account-menu";
import { BLOG } from "./admin-shell";

const BOTTOM =
  "flex h-(--nav-row) flex-1 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-[11px] text-text-dim short:flex-row short:gap-2";

type ListScreenProps = { account: Account; onNew?: () => void; isLoading?: boolean; children: ReactNode };

/** 글 목록을 둘러싼 탭과 휴대폰의 위아래 메뉴 */
export const ListScreen = ({ account, onNew, isLoading, children }: ListScreenProps) => (
  <>
    <div className="sticky top-0 z-20 border-b bg-shell px-safe pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex h-12 items-center">
        <AccountMenu {...account} side="bottom" className="flex size-12 items-center justify-center" imageClass="size-5" />
        <span className="flex-1 truncate text-center font-medium text-text-strong">글 목록</span>
        {onNew ? (
          <button type="button" aria-label="새 글 쓰기" onClick={onNew} className="flex size-12 items-center justify-center text-link">
            <Icon name="plus" size={22} />
          </button>
        ) : (
          <span className="w-12" />
        )}
      </div>
    </div>
    <div className="px-safe pb-nav lg:pt-title lg:pb-status lg:pl-12">
      <div className="sticky top-title z-10 hidden h-tabs bg-shell shadow-[inset_0_-1px_var(--line)] lg:flex">
        <div className="flex items-center gap-2 border-t-2 border-r border-t-accent bg-editor px-3.5 text-[13px] text-text-strong">
          <Icon name="list" size={14} />글 목록
        </div>
      </div>
      {isLoading && <div aria-hidden="true" className="progress" />}
      <main>{children}</main>
    </div>
    <nav aria-label="아래 메뉴" className="fixed inset-x-0 bottom-0 z-20 flex h-nav items-start border-t bg-shell px-safe lg:hidden">
      <a href={LIST_PATH} aria-current="page" className={cn(BOTTOM, "border-accent text-text-strong")}>
        <Icon name="list" size={21} />글 목록
      </a>
      <a {...BLOG} className={BOTTOM}>
        <Icon name="home" size={21} />
        블로그
      </a>
      <ThemeButton className={BOTTOM} size={21} label="테마" />
    </nav>
  </>
);

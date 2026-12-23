"use client";

import { useState } from "react";
import { ThemeSheet } from "@/components/editor/settings-menu";
import { Icon } from "@/components/icons";
import { ABOUT_PATH, changesPath, LIST_PATH } from "@/lib/admin/route";
import { cn } from "@/lib/utils";
import { BLOG, changesLabel } from "./admin-shell";

const ITEM =
  "flex h-(--nav-row) flex-1 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-[11px] text-text-dim short:flex-row short:gap-2";
const CURRENT = "border-accent text-text-strong";

/** 휴대폰의 아래 메뉴 */
export const MobileNav = ({ screen, changeCount = 0 }: { screen: "list" | "changes" | "about"; changeCount?: number }) => (
  <nav aria-label="아래 메뉴" className="fixed inset-x-0 bottom-0 z-20 flex h-nav items-start border-t bg-shell px-safe lg:hidden">
    <a href={LIST_PATH} aria-current={screen === "list" ? "page" : undefined} className={cn(ITEM, screen === "list" && CURRENT)}>
      <Icon name="list" size={21} />글 목록
    </a>
    <a
      href={changesPath()}
      aria-label={changesLabel(changeCount)}
      aria-current={screen === "changes" ? "page" : undefined}
      className={cn(ITEM, screen === "changes" && CURRENT)}
    >
      <Icon name="branch" size={21} />
      <span>변경 사항{changeCount > 0 && ` ${changeCount}`}</span>
    </a>
    <a href={ABOUT_PATH} aria-current={screen === "about" ? "page" : undefined} className={cn(ITEM, screen === "about" && CURRENT)}>
      <Icon name="info" size={21} />
      정보
    </a>
    <a {...BLOG} className={ITEM}>
      <Icon name="home" size={21} />
      블로그
    </a>
    <ThemeButton />
  </nav>
);

function ThemeButton() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(true)} className={ITEM}>
        <Icon name="theme" size={21} />
        테마
      </button>
      <ThemeSheet open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}

"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isCurrent } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { PANEL_BUTTONS, useShell, type Panel } from "./shell-context";
import { ThemeSheet } from "./theme-sheet";

const ITEM =
  "flex h-(--nav-row) flex-1 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-[11px] text-text-dim short:flex-row short:gap-2";
const ACTIVE = "border-accent text-text-strong";

/** 창이 열려도 창 위에 남아서, 다른 메뉴로 바로 옮기거나 같은 메뉴를 다시 눌러 닫을 수 있다 */
export function BottomNav() {
  const pathname = useCurrentPath();
  const { panel, setPanel } = useShell();
  const link = (icon: IconName, label: string, href: string) => (
    <Link href={href} onClick={() => setPanel(null)} className={cn(ITEM, !panel && isCurrent(href, pathname) && ACTIVE)}>
      <Icon name={icon} size={21} />
      {label}
    </Link>
  );
  const button = (icon: IconName, label: string, target: NonNullable<Panel>) => (
    <button
      type="button"
      aria-expanded={panel === target}
      onClick={() => setPanel(panel === target ? null : target)}
      className={cn(ITEM, panel === target && ACTIVE)}
    >
      <Icon name={icon} size={21} />
      {label}
    </button>
  );
  return (
    <>
      <nav
        aria-label="아래 메뉴"
        {...PANEL_BUTTONS}
        className="pointer-events-auto fixed inset-x-0 bottom-0 z-45 flex h-nav items-start border-t bg-shell px-safe lg:hidden"
      >
        {link("home", "홈", "/")}
        {/* 글에서는 탐색기를 왼쪽 위의 버튼으로 연다 */}
        {pathname.startsWith("/posts/") ? button("outline", "목차", "outline") : button("files", "탐색기", "drawer")}
        {button("search", "검색", "search")}
        {link("tag", "태그", "/tags/")}
        {button("theme", "테마", "theme")}
      </nav>
      <ThemeSheet open={panel === "theme"} onOpenChange={(open) => setPanel(open ? "theme" : null)} />
    </>
  );
}

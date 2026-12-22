"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";
import { SEARCH_TOGGLE } from "@/components/search/search-panel";
import { isCurrent } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useShell } from "./shell-context";
import { ThemeButton } from "./theme-button";

const ITEM =
  "flex h-14 flex-1 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-[11px] text-text-dim";
const ACTIVE = "border-accent text-text-strong";

export function BottomNav() {
  const pathname = usePathname();
  const { panel, setPanel } = useShell();
  const link = (icon: IconName, label: string, href: string) => (
    <Link href={href} className={cn(ITEM, !panel && isCurrent(href, pathname) && ACTIVE)}>
      <Icon name={icon} size={21} />
      {label}
    </Link>
  );
  const button = (icon: IconName, label: string, target: "drawer" | "outline") => (
    <button type="button" onClick={() => setPanel(target)} className={cn(ITEM, panel === target && ACTIVE)}>
      <Icon name={icon} size={21} />
      {label}
    </button>
  );
  return (
    <nav
      aria-label="아래 메뉴"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t bg-shell pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      {link("home", "홈", "/")}
      {button("files", "탐색기", "drawer")}
      <button
        type="button"
        {...SEARCH_TOGGLE}
        onClick={() => setPanel(panel === "search" ? null : "search")}
        className={cn(ITEM, panel === "search" && ACTIVE)}
      >
        <Icon name="search" size={21} />
        검색
      </button>
      {pathname.startsWith("/posts/") ? button("outline", "목차", "outline") : link("tag", "태그", "/tags/")}
      <ThemeButton className={ITEM} size={21} label="테마" />
    </nav>
  );
}

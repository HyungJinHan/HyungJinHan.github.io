"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Icon, type IconName } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isCurrent } from "@/config/navigation";
import { isPostPath } from "@/lib/posts/translation";
import { cn } from "@/lib/utils";
import { BOTTOM_ITEM, CURRENT } from "./nav-style";
import { PANEL_BUTTONS, useShell, type Panel } from "./shell-context";
import { SettingsSheet } from "./settings-sheet";

/** 창이 열려도 창 위에 남아서, 다른 메뉴로 바로 옮기거나 같은 메뉴를 다시 눌러 닫을 수 있다 */
export function BottomNav() {
  const { t } = useTranslation();
  const pathname = useCurrentPath();
  const { panel, setPanel } = useShell();
  const link = (icon: IconName, label: string, href: string) => (
    <Link href={href} onClick={() => setPanel(null)} className={cn(BOTTOM_ITEM, !panel && isCurrent(href, pathname) && CURRENT)}>
      <Icon name={icon} size={21} />
      {label}
    </Link>
  );
  const button = (icon: IconName, label: string, target: NonNullable<Panel>) => (
    <button
      type="button"
      aria-expanded={panel === target}
      onClick={() => setPanel(panel === target ? null : target)}
      className={cn(BOTTOM_ITEM, panel === target && CURRENT)}
    >
      <Icon name={icon} size={21} />
      {label}
    </button>
  );
  return (
    <>
      <nav
        aria-label={t("아래 메뉴")}
        {...PANEL_BUTTONS}
        className="pointer-events-auto fixed inset-x-0 bottom-0 z-45 flex h-nav items-start border-t bg-shell px-safe lg:hidden"
      >
        {link("home", t("홈"), "/")}
        {/* 글에서는 탐색기를 왼쪽 위의 버튼으로 연다 */}
        {isPostPath(pathname) ? button("outline", t("목차"), "outline") : button("files", t("탐색기"), "drawer")}
        {button("search", t("검색"), "search")}
        {link("tag", t("태그"), "/tags/")}
        {button("settings", t("설정"), "settings")}
      </nav>
      <SettingsSheet open={panel === "settings"} onOpenChange={(open) => setPanel(open ? "settings" : null)} />
    </>
  );
}

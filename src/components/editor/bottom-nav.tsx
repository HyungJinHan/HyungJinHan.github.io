"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import type { IconName } from "@/components/icons";
import { useCurrentPath } from "@/hooks/use-navigation";
import { isCurrent } from "@/config/navigation";
import { isPostPath } from "@/lib/posts/translation";
import { BottomButton, BottomLink, BottomMenu } from "./bottom-menu";
import { PANEL_BUTTONS, useShell, type Panel } from "./shell-context";
import { SettingsSheet } from "./settings-sheet";

/** 창이 열려도 창 위에 남아서, 다른 메뉴로 바로 옮기거나 같은 메뉴를 다시 눌러 닫을 수 있다 */
export function BottomNav() {
  const { t } = useTranslation();
  const pathname = useCurrentPath();
  const { panel, setPanel } = useShell();
  const link = (icon: IconName, label: string, href: string) => (
    <BottomLink as={Link} icon={icon} href={href} onClick={() => setPanel(null)} isCurrent={!panel && isCurrent(href, pathname)}>
      {label}
    </BottomLink>
  );
  const button = (icon: IconName, label: string, target: NonNullable<Panel>) => (
    <BottomButton icon={icon} aria-expanded={panel === target} onClick={() => setPanel(panel === target ? null : target)} isCurrent={panel === target}>
      {label}
    </BottomButton>
  );
  return (
    <>
      <BottomMenu {...PANEL_BUTTONS} className="pointer-events-auto z-45">
        {link("home", t("홈"), "/")}
        {/* 글에서는 탐색기를 왼쪽 위의 버튼으로 연다 */}
        {isPostPath(pathname) ? button("outline", t("목차"), "outline") : button("files", t("탐색기"), "drawer")}
        {button("search", t("검색"), "search")}
        {link("tag", t("태그"), "/tags/")}
        {button("settings", t("설정"), "settings")}
      </BottomMenu>
      <SettingsSheet hasCredit open={panel === "settings"} onOpenChange={(open) => setPanel(open ? "settings" : null)} />
    </>
  );
}

"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { localizeFolders, type ExplorerFolder } from "@/lib/posts/explorer-tree";

export type Panel = "drawer" | "outline" | "search" | "settings" | "game" | "memo" | null;
type SiteIndex = { folders: ExplorerFolder[]; popularTags: string[] };
type Shell = SiteIndex & { panel: Panel; setPanel: (panel: Panel) => void };

/** 창을 여닫는 버튼에 붙인다. 바깥을 누른 것으로 보고 닫았다가 다시 열지 않게 한다 */
export const PANEL_BUTTONS = { "data-panel-buttons": "" };

export function keepForPanelButtons(event: Event) {
  if ((event.target as Element).closest?.("[data-panel-buttons]")) event.preventDefault();
}

const ShellContext = createContext<Shell | null>(null);

/** 한 번에 하나만 열리는 창(탐색기 · 목차 · 검색 · 설정 · 게임 · 메모)과, 어느 화면에서나 쓰는 글 목록을 갖는다 */
export function ShellProvider({ folders, popularTags, children }: SiteIndex & { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const { i18n } = useTranslation();
  const localized = useMemo(() => localizeFolders(folders, i18n.language), [folders, i18n.language]);
  return <ShellContext value={{ folders: localized, popularTags, panel, setPanel }}>{children}</ShellContext>;
}

export function useShell() {
  const { t } = useTranslation();
  const shell = use(ShellContext);
  if (!shell) throw new Error(t("ShellProvider 안에서만 쓸 수 있습니다"));
  return shell;
}

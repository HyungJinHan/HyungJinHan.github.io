"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { TocItem } from "@/lib/markdown/toc";
import { localizeFolders, type ExplorerFolder } from "@/lib/posts/explorer-tree";

export type Panel = "drawer" | "outline" | "search" | "settings" | "game" | "memo" | null;
/** PC 의 왼쪽 칸에 보이는 것 */
export type Side = "files" | "search" | "category" | "tag" | "archive";
export type TagCount = { name: string; count: number };
type SiteIndex = { folders: ExplorerFolder[]; /** 글이 많은 것부터 */ tags: TagCount[] };
type Outline = TocItem[] | "loading";
type Shell = SiteIndex & {
  panel: Panel;
  setPanel: (panel: Panel) => void;
  side: Side;
  setSide: (side: Side) => void;
  /** 보고 있는 글의 제목들 */
  outline?: Outline;
  /** 돌려주는 것을 부르면 뺀다 */
  addOutline: (outline: Outline) => () => void;
};

/** 창을 여닫는 버튼에 붙인다. 바깥을 누른 것으로 보고 닫았다가 다시 열지 않게 한다 */
export const PANEL_BUTTONS = { "data-panel-buttons": "" };

export function keepForPanelButtons(event: Event) {
  if ((event.target as Element).closest?.("[data-panel-buttons]")) event.preventDefault();
}

const ShellContext = createContext<Shell | null>(null);

/** 한 번에 하나만 열리는 창(탐색기 · 목차 · 검색 · 설정 · 게임 · 메모)과, 어느 화면에서나 쓰는 글 목록을 갖는다 */
export function ShellProvider({ folders, tags, children }: SiteIndex & { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [side, setSide] = useState<Side>("files");
  // 다음 글을 받는 동안에는 보던 글과 스켈레톤이 함께 있다. 나중에 뜬 것을 보인다
  const [outlines, setOutlines] = useState<{ value: Outline }[]>([]);
  const addOutline = useCallback((value: Outline) => {
    const added = { value };
    setOutlines((all) => [...all, added]);
    return () => setOutlines((all) => all.filter((one) => one !== added));
  }, []);
  const { i18n } = useTranslation();
  const localized = useMemo(() => localizeFolders(folders, i18n.language), [folders, i18n.language]);
  return <ShellContext value={{ folders: localized, tags, panel, setPanel, side, setSide, outline: outlines.at(-1)?.value, addOutline }}>{children}</ShellContext>;
}

export function useShell() {
  const { t } = useTranslation();
  const shell = use(ShellContext);
  if (!shell) throw new Error(t("ShellProvider 안에서만 쓸 수 있습니다"));
  return shell;
}

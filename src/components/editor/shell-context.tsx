"use client";

import { createContext, use, useState, type ReactNode } from "react";

export type Panel = "drawer" | "outline" | "search" | null;
type Shell = { panel: Panel; setPanel: (panel: Panel) => void };

/** 창을 여닫는 버튼에 붙인다. 바깥을 누른 것으로 보고 닫았다가 다시 열지 않게 한다 */
export const PANEL_BUTTONS = { "data-panel-buttons": "" };

export function keepForPanelButtons(event: Event) {
  if ((event.target as Element).closest?.("[data-panel-buttons]")) event.preventDefault();
}

const ShellContext = createContext<Shell | null>(null);

/** 한 번에 하나만 열리는 창(탐색기 · 목차 · 검색)을 기억한다 */
export function ShellProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel>(null);
  return <ShellContext value={{ panel, setPanel }}>{children}</ShellContext>;
}

export function useShell() {
  const shell = use(ShellContext);
  if (!shell) throw new Error("ShellProvider 안에서만 쓸 수 있습니다");
  return shell;
}

"use client";

import { createContext, use, useState, type ReactNode } from "react";

type Panel = "drawer" | "outline" | "search" | null;
type Shell = { panel: Panel; setPanel: (panel: Panel) => void };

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

"use client";

import { useSyncExternalStore } from "react";
import { SIDEBAR_WIDTH } from "@/lib/preferences";
import { subscribeRoot } from "./use-root-data";

/** 넓혀도 창의 3분의 1을 넘지 않는다. globals.css 의 --spacing-sidebar 와 같다 */
const maxWidth = () => Math.min(480, innerWidth * 0.33);

const readWidth = () => parseInt(document.documentElement.style.getPropertyValue("--sidebar-width")) || SIDEBAR_WIDTH.first;

/** 끌어서 바꾼 너비는 다음 방문에도 쓴다 */
export function resizeSidebar(wanted: number) {
  const next = Math.round(Math.max(SIDEBAR_WIDTH.min, Math.min(wanted, maxWidth())));
  document.documentElement.style.setProperty("--sidebar-width", `${next}px`);
  try {
    localStorage.setItem(SIDEBAR_WIDTH.key, String(next));
  } catch {
    // 저장할 수 없는 브라우저에서는 이번 방문에만 이 너비로 쓴다
  }
}

export const useSidebarWidth = () => useSyncExternalStore(subscribeRoot, readWidth, () => SIDEBAR_WIDTH.first);

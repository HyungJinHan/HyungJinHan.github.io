"use client";

import { useSyncExternalStore } from "react";

const FIRST_HEIGHT = 260;

/** 0 이면 닫힌 것 */
let height = 0;
const listeners = new Set<() => void>();

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

export function setTerminalHeight(next: number) {
  height = next;
  // 본문과 알림이 터미널에 가리지 않게 자리를 비운다 (globals.css 의 --spacing-dock)
  document.documentElement.style.setProperty("--terminal-height", `${height}px`);
  listeners.forEach((notify) => notify());
}

export const growTerminal = (needed: number) => setTerminalHeight(Math.max(height, needed));
export const toggleTerminal = () => setTerminalHeight(height ? 0 : FIRST_HEIGHT);

/** 끌어서 크기를 바꾸는 동안 터미널을 쓰는 곳만 다시 그리도록 화면 뼈대의 상태와 따로 둔다 */
export const useTerminalHeight = () => useSyncExternalStore(subscribe, () => height, () => 0);

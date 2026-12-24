"use client";

import { useSyncExternalStore } from "react";

/** help 의 모든 줄이 한눈에 들어온다 */
const FIRST_HEIGHT = 340;
const OPENED = "terminal-opened";

/** 화면 뼈대의 상태와 따로 두어, 끌어서 크기를 바꾸는 동안 터미널을 쓰는 곳만 다시 그린다 */
let height = 0;
/** 터미널이 대신 쳐 줄 명령 */
let request: { command: string } | null = null;
let hasOpened: boolean | undefined;
const listeners = new Set<() => void>();

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

function change(next: { height?: number; request?: typeof request }) {
  ({ height = height, request = request } = next);
  if (height > 0) rememberOpened();
  else request = null;
  // 본문과 알림이 터미널에 가리지 않게 자리를 비운다 (globals.css 의 --spacing-dock)
  document.documentElement.style.setProperty("--terminal-height", `${height}px`);
  listeners.forEach((notify) => notify());
}

/** 0 이면 닫는다 */
export const setTerminalHeight = (next: number) => change({ height: next });
export const growTerminal = (needed: number) => change({ height: Math.max(height, needed) });
export const toggleTerminal = () => change({ height: height ? 0 : FIRST_HEIGHT });
/** 창 높이만큼 달라고 하면 --terminal-space 가 본문이 조금 보이는 데까지 키운다 */
export const toggleLargeTerminal = () => change({ height: isLarge() ? FIRST_HEIGHT : window.innerHeight });
const isLarge = () => height >= window.innerHeight - 200;
export const runInTerminal = (command: string) => change({ height: height || FIRST_HEIGHT, request: { command } });
export const finishRequest = () => change({ request: null });

export const useTerminalHeight = () => useSyncExternalStore(subscribe, () => height, () => 0);
export const useIsLargeTerminal = () => useSyncExternalStore(subscribe, isLarge, () => false);
export const useTerminalRequest = () => useSyncExternalStore(subscribe, () => request, () => null);

/** 터미널을 한 번이라도 열어 본 사람인지. 알 수 없으면 열어 본 것으로 본다 */
export const useHasOpenedTerminal = () => useSyncExternalStore(subscribe, readOpened, () => true);

function readOpened() {
  if (hasOpened === undefined) {
    try {
      hasOpened = localStorage.getItem(OPENED) !== null;
    } catch {
      hasOpened = true;
    }
  }
  return hasOpened;
}

function rememberOpened() {
  if (readOpened()) return;
  hasOpened = true;
  try {
    localStorage.setItem(OPENED, "true");
  } catch {
    // 저장할 수 없는 브라우저에서는 이번 방문에만 기억한다
  }
}

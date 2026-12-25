"use client";

import { useSyncExternalStore } from "react";

const SAVED = "admin-progress-height";
const FIRST_HEIGHT = 230;
const MIN_HEIGHT = 120;
/** 이보다 작게 끌어 내리면 접는다 */
const FOLD_BELOW = 70;
const FOLDED = { height: FIRST_HEIGHT, isOpen: false };

type Panel = typeof FOLDED;

/** 화면을 옮겨도 그대로 있게 화면 밖에 둔다. 높이는 다음에 열 때도 기억한다 */
let panel: Panel | undefined;
const listeners = new Set<() => void>();

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

export function readPanel(): Panel {
  if (panel) return panel;
  let saved = 0;
  try {
    saved = Number(localStorage.getItem(SAVED));
  } catch {
    // 저장할 수 없는 브라우저에서는 처음 높이로 연다
  }
  return (panel = { height: saved >= MIN_HEIGHT ? saved : FIRST_HEIGHT, isOpen: false });
}

function change(next: Partial<Panel>) {
  panel = { ...readPanel(), ...next };
  try {
    if (next.height) localStorage.setItem(SAVED, String(panel.height));
  } catch {
    // 이번에만 이 높이로 쓴다
  }
  listeners.forEach((notify) => notify());
}

/** 올리기 시작하면 진행 상황이 보이게 연다 */
export const openProgress = () => change({ isOpen: true });
export const toggleProgress = () => change({ isOpen: !readPanel().isOpen });
export const resizeProgress = (height: number) => change(height < FOLD_BELOW ? { isOpen: false } : { height: Math.round(Math.max(MIN_HEIGHT, height)), isOpen: true });

export const useProgressPanel = () => useSyncExternalStore(subscribe, readPanel, () => FOLDED);

"use client";

import { useSyncExternalStore } from "react";
import { STORAGE, type RootData } from "@/lib/preferences";

/** <html> 의 속성이 바뀌면 알린다 */
export function subscribeRoot(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true });
  return () => observer.disconnect();
}

/** <html> 의 data-* 를 화면 설정의 원본으로 쓴다. 첫 화면을 그리기 전에 스크립트가 먼저 채워 둔다 */
export const useRootData = <K extends keyof RootData>(key: K, initial: RootData[K]) =>
  useSyncExternalStore(
    subscribeRoot,
    () => (document.documentElement.dataset[key] as RootData[K] | undefined) ?? initial,
    () => initial,
  );

/** 방문자가 바꾸는 설정. 바꾼 것은 다음 방문에도 남는다 */
export function useSetting<K extends keyof typeof STORAGE>(key: K, initial: RootData[K]) {
  const value = useRootData(key, initial);
  const set = (next: RootData[K]) => {
    document.documentElement.dataset[key] = next;
    try {
      localStorage.setItem(STORAGE[key], next);
    } catch {
      // 저장할 수 없는 브라우저에서는 이번 방문에만 적용한다
    }
  };
  return [value, set] as const;
}

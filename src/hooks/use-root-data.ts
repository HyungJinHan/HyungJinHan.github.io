"use client";

import { useSyncExternalStore } from "react";
import { STORAGE, type Preference } from "@/lib/preferences";

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-explorer"] });
  return () => observer.disconnect();
}

/** <html> 의 data-* 를 화면 설정의 원본으로 쓴다. 첫 화면을 그리기 전에 스크립트가 먼저 채워 둔다 */
export function useRootData<K extends keyof Preference>(key: K, initial: Preference[K]) {
  const value = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset[key] as Preference[K],
    () => initial,
  );
  const set = (next: Preference[K]) => {
    document.documentElement.dataset[key] = next;
    try {
      localStorage.setItem(STORAGE[key], next);
    } catch {
      // 저장할 수 없는 브라우저에서는 이번 방문에만 적용한다
    }
  };
  return [value, set] as const;
}

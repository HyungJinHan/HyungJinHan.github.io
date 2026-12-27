"use client";

import { usePathname } from "next/navigation";
import { useOffline } from "next/offline";
import { useEffect, useState, useSyncExternalStore } from "react";
import { withoutBase } from "@/config/base-path";
import { samePath } from "@/lib/posts/find";
import { rememberPosition } from "./use-tabs";

/** 금방 열리는 화면에서는 스켈레톤이 번쩍이지 않게 이만큼 기다린다 */
const SKELETON_DELAY = 200;
const SLOW_DELAY = 8000;

let target: string | null = null;
const listeners = new Set<() => void>();

export function startNavigation(url: string) {
  rememberPosition();
  target = withoutBase(new URL(url, location.href).pathname);
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

/** 옮겨 가는 중인 주소. 도착했거나 연결이 끊겨 기다리는 동안에는 null */
function usePendingPath() {
  const pathname = usePathname();
  const offline = useOffline();
  const path = useSyncExternalStore(subscribe, () => target, () => null);
  return offline || !path || samePath(path, pathname) ? null : path;
}

/** 404.html 은 주소를 모르고 만든 파일이다. 같은 주소로 그려야 처음 HTML 과 어긋나지 않고, 없는 화면이 메뉴에 표시되지도 않는다 */
const MISSING = "/_not-found/";
let missingPath: string | null | undefined;

function hideMissing(pathname: string) {
  if (typeof document === "undefined") return pathname;
  if (missingPath === undefined) missingPath = document.querySelector("[data-not-found]") ? withoutBase(location.pathname) : null;
  return missingPath !== null && samePath(missingPath, pathname) ? MISSING : pathname;
}

/** 메뉴와 탐색기는 새 화면이 다 오기 전에 누른 곳부터 표시한다 */
export function useCurrentPath() {
  const pathname = usePathname();
  return usePendingPath() ?? hideMissing(pathname);
}

export function useLoading() {
  const path = usePendingPath();
  const loading = useElapsed(path, SKELETON_DELAY);
  const slow = useElapsed(path, SLOW_DELAY);
  return { path: loading ? path : null, slow };
}

function useElapsed(key: string | null, delay: number) {
  const [reached, setReached] = useState<string | null>(null);
  useEffect(() => {
    if (!key) return;
    const timer = setTimeout(() => setReached(key), delay);
    return () => {
      clearTimeout(timer);
      setReached(null);
    };
  }, [key, delay]);
  return key !== null && reached === key;
}

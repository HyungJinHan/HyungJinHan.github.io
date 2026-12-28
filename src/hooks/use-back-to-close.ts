"use client";

import { useEffect, useEffectEvent } from "react";
import { useIsDesktop } from "./use-media";

/** 열린 창을 닫는 함수. 나중에 연 것이 뒤에 온다 */
const windows: (() => void)[] = [];
/** 방문 기록에 창 때문에 더해 둔 칸의 수 */
let added = 0;
let isLeaving = false;
let isWatching = false;

/** 창이 다른 창으로 바뀔 때는 칸을 그대로 쓰도록, 닫고 여는 것이 모두 끝난 다음에 맞춘다 */
const settle = () =>
  setTimeout(() => {
    if (isLeaving) return;
    while (added < windows.length) history.pushState({ ...history.state, windows: ++added }, "");
    if (added > windows.length) {
      const extra = added - windows.length;
      added = windows.length;
      history.go(-extra);
    }
  });

function onPopState({ state }: PopStateEvent) {
  const depth: number = state?.windows ?? 0;
  // 앞으로 가기로 닫힌 창의 칸에 왔다
  if (depth > windows.length) return history.go(windows.length - depth);
  added = depth;
  windows.splice(depth).reverse().forEach((close) => close());
}

/** 글 안의 자리로 가는 링크. 창의 칸을 그 자리로 바꾼다 */
function onClick(event: MouseEvent) {
  const link = (event.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
  if (!link || !added || event.defaultPrevented) return;
  event.preventDefault();
  added = 0;
  location.replace(link.href);
}

/** 창에서 다른 화면으로 옮길 때, 새 화면이 창의 칸을 대신하게 한다. 그러면 뒤로 가기가 창을 열었던 화면으로 간다 */
export function leaveWindow(url: string) {
  if (!added || isLeaving || new URL(url, location.href).href === location.href) return;
  isLeaving = true;
  const { pushState } = history;
  history.pushState = (...entry) => {
    history.pushState = pushState;
    isLeaving = false;
    added = 0;
    history.replaceState(...entry);
    settle();
  };
}

/** 휴대폰에서 창이 열려 있으면 뒤로 가기가 블로그를 나가지 않고 창을 닫는다 */
export function useBackToClose(open: boolean, onClose: () => void) {
  const isActive = !useIsDesktop() && open;
  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (!isActive) return;
    if (!isWatching) {
      isWatching = true;
      window.addEventListener("popstate", onPopState);
      document.addEventListener("click", onClick);
    }
    const entry = () => close();
    windows.push(entry);
    settle();
    return () => {
      const index = windows.indexOf(entry);
      if (index >= 0) windows.splice(index, 1);
      settle();
    };
  }, [isActive]);
}

"use client";

import { useSyncExternalStore } from "react";

function subscribe(notify: () => void) {
  const view = window.visualViewport;
  view?.addEventListener("resize", notify);
  view?.addEventListener("scroll", notify);
  return () => {
    view?.removeEventListener("resize", notify);
    view?.removeEventListener("scroll", notify);
  };
}

const read = () => {
  const view = window.visualViewport;
  // 손가락으로 확대한 동안에는 화면을 줄이지 않는다
  return view && view.scale === 1 ? `${Math.round(view.offsetTop)},${Math.round(view.height)}` : "";
};

/** 휴대폰에서 키보드가 올라와도 도구가 그 바로 위에 붙어 있게, 키보드에 가리지 않은 자리만 쓴다 */
export function useVisibleArea(enabled: boolean) {
  const [top, height] = useSyncExternalStore(subscribe, read, () => "").split(",").map(Number);
  return enabled && height ? { top, height } : undefined;
}

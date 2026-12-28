"use client";

import { useEffect, useSyncExternalStore } from "react";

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

/** 주소 표시줄이 접히는 것보다 크고, 키보드보다 작은 높이 */
const KEYBOARD = 120;

/** 휴대폰은 키보드를 내려도 커서가 남는다. 다 썼다고 보고 커서를 뺀다 */
export function useBlurWithKeyboard(enabled: boolean) {
  useEffect(() => {
    const view = window.visualViewport;
    if (!enabled || !view) return;
    let { width, height: full } = view;
    let isUp = false;
    return subscribe(() => {
      if (view.scale !== 1) return;
      // 화면을 돌리면 처음부터 다시 잰다
      if (view.width !== width) {
        ({ width, height: full } = view);
        isUp = false;
      }
      full = Math.max(full, view.height);
      if (full - view.height > KEYBOARD) isUp = true;
      else if (isUp) {
        isUp = false;
        const focused = document.activeElement;
        if (focused instanceof HTMLTextAreaElement || focused instanceof HTMLInputElement) focused.blur();
      }
    });
  }, [enabled]);
}
